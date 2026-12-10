import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { safeEqual } from "@/lib/api-security";
import { runCbseNoticeSync } from "@/lib/cbse-notice-sync";
import { notify } from "@/lib/notifications/service";
import { runWithCronCpuBudget } from "@/lib/server/cron-cpu-budget";

export const runtime = "nodejs";
export const maxDuration = 60;

function isAfterSevenPmIndia(): boolean {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date()),
  );
  return hour >= 19;
}

function validCronSecret(request: NextRequest): boolean {
  const expected = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization") ?? "";
  return Boolean(
    expected &&
    expected.length >= 32 &&
    safeEqual(authorization, `Bearer ${expected}`),
  );
}

async function run(trigger: "cron" | "manual", actorUid?: string) {
  try {
    const result = await runCbseNoticeSync(trigger);
    if (result.imported + result.updated > 0)
      void notify({
        type: "cbse.notice_published",
        referenceId: result.runId,
        dedupeKey: `cbse-sync-run:${result.runId}`,
        digestCount: result.imported + result.updated,
        actorUid,
      });
    if (result.status === "failed")
      void notify({
        type: "system.error",
        referenceId: result.runId,
        dedupeKey: `cbse-sync-error:${result.runId}`,
        actorUid,
      });
    if (result.imported || result.updated || result.retentionDeleted) {
      revalidateTag("cbse-notices");
      revalidatePath("/cbse-notices");
      revalidatePath("/");
    }
    return NextResponse.json(result, {
      status:
        result.status === "already-running" ||
        result.status === "already-ran-today"
          ? 409
          : result.status === "failed"
            ? 502
            : 200,
    });
  } catch (error) {
    void notify({
      type: "system.error",
      referenceId: "cbse-sync",
      dedupeKey: `cbse-sync-error:${new Date().toISOString().slice(0, 16)}`,
    });
    console.error("CBSE notice synchronization failed:", error);
    return NextResponse.json(
      { error: "CBSE notice synchronization failed." },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  if (!validCronSecret(request))
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!isAfterSevenPmIndia())
    return NextResponse.json(
      { error: "The scheduled CBSE sync runs after 7:00 PM India time." },
      { status: 425 },
    );
  const guarded = await runWithCronCpuBudget("cbse-sync", () => run("cron"));
  return guarded.allowed
    ? guarded.value
    : NextResponse.json(
        { error: "Monthly background CPU budget reached; sync was skipped." },
        { status: 429 },
      );
}

export async function POST(request: NextRequest) {
  if (!isAfterSevenPmIndia())
    return NextResponse.json(
      { error: "CBSE synchronization is available after 7:00 PM India time." },
      { status: 425 },
    );
  if (validCronSecret(request)) {
    const guarded = await runWithCronCpuBudget("cbse-sync", () => run("cron"));
    return guarded.allowed
      ? guarded.value
      : NextResponse.json(
          { error: "Monthly background CPU budget reached; sync was skipped." },
          { status: 429 },
        );
  }
  const authorization = await authorizeAdminPermission("cbseNotices.create");
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  const guarded = await runWithCronCpuBudget("cbse-sync", () =>
    run("manual", authorization.admin.uid),
  );
  return guarded.allowed
    ? guarded.value
    : NextResponse.json(
        { error: "Monthly background CPU budget reached; sync was skipped." },
        { status: 429 },
      );
}
