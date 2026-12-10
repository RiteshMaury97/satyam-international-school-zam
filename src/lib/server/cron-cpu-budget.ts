import "server-only";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

// Cron functions are capped at 60 seconds. Reserve that full amount before a
// run so concurrent jobs and failed invocations cannot overbook the monthly
// background-work budget. A crashed invocation intentionally leaves its
// reservation in place until the month rolls over.
const MAX_RUN_MS = 60_000;
const MONTHLY_CRON_BUDGET_MS = 90 * 60_000;

export async function runWithCronCpuBudget<T>(
  job: string,
  task: () => Promise<T>,
): Promise<{ allowed: true; value: T } | { allowed: false }> {
  const db = getFirebaseAdminFirestore();
  const month = new Date().toISOString().slice(0, 7);
  const budgetRef = db
    .collection("system_usage_budgets")
    .doc(`cron-cpu-${month}`);
  const reserved = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(budgetRef);
    const current = snapshot.data() ?? {};
    const usedMs = Number(current.usedMs) || 0;
    const reservedMs = Number(current.reservedMs) || 0;
    if (usedMs + reservedMs + MAX_RUN_MS > MONTHLY_CRON_BUDGET_MS) return false;
    transaction.set(
      budgetRef,
      {
        usedMs,
        reservedMs: reservedMs + MAX_RUN_MS,
        lastJob: job,
        updatedAt: new Date(),
      },
      { merge: true },
    );
    return true;
  });
  if (!reserved) return { allowed: false };

  const started = process.cpuUsage();
  try {
    const value = await task();
    return { allowed: true, value };
  } finally {
    const elapsed = process.cpuUsage(started);
    const usedMs = (elapsed.user + elapsed.system) / 1000;
    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(budgetRef);
      const current = snapshot.data() ?? {};
      transaction.set(
        budgetRef,
        {
          usedMs: (Number(current.usedMs) || 0) + usedMs,
          reservedMs: Math.max(
            0,
            (Number(current.reservedMs) || 0) - MAX_RUN_MS,
          ),
          lastJob: job,
          updatedAt: new Date(),
        },
        { merge: true },
      );
    });
  }
}
