import { NextRequest, NextResponse } from "next/server";
import { notify } from "@/lib/notifications/service";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getAdminResource } from "@/lib/admin-resource-registry";

export const runtime = "nodejs";
function dateOf(value: unknown): Date | null {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  )
    return value.toDate() as Date;
  if (typeof value === "string") {
    const result = new Date(value);
    return Number.isNaN(result.getTime()) ? null : result;
  }
  return null;
}
function threshold(
  name: string,
  fallback: number,
  min: number,
  max: number,
): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value >= min && value <= max
    ? Math.floor(value)
    : fallback;
}
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getFirebaseAdminFirestore();
  const now = Date.now();
  const complaintUnattendedHours = threshold(
    "NOTIFICATION_COMPLAINT_UNATTENDED_HOURS",
    72,
    1,
    720,
  );
  const privacyResponseDays = threshold(
    "NOTIFICATION_PRIVACY_RESPONSE_DAYS",
    30,
    1,
    365,
  );
  const privacyDeadlineWindowHours = threshold(
    "NOTIFICATION_PRIVACY_DEADLINE_WINDOW_HOURS",
    72,
    1,
    720,
  );
  const expiringNoticeDays = threshold(
    "NOTIFICATION_EXPIRING_NOTICE_DAYS",
    7,
    1,
    90,
  );
  const expiringJobDays = threshold("NOTIFICATION_EXPIRING_JOB_DAYS", 7, 1, 90);
  const upcomingEventHours = threshold(
    "NOTIFICATION_UPCOMING_EVENT_HOURS",
    48,
    1,
    720,
  );
  const due = (date: Date | null, minHours: number, maxHours: number) =>
    Boolean(
      date &&
      date.getTime() > now + minHours * 3600000 &&
      date.getTime() <= now + maxHours * 3600000,
    );
  const sent: string[] = [];
  try {
    for (const collection of ["parentComplaints", "studentComplaints"]) {
      const rows = await db.collection(String(getAdminResource(collection)!.collection)).limit(500).get();
      for (const row of rows.docs) {
        const data = row.data();
        const created = dateOf(data.createdAt);
        if (
          !data.resolvedAt &&
          !["resolved", "closed"].includes(
            String(data.status || "").toLowerCase(),
          ) &&
          created &&
          now - created.getTime() >= complaintUnattendedHours * 3600000
        ) {
          const key = `cron:complaint:${row.id}:${new Date().toISOString().slice(0, 10)}`;
          await notify({
            type: "complaint.unattended",
            sourceCollection: collection,
            referenceId: row.id,
            dedupeKey: key,
          });
          sent.push(key);
        }
      }
    }
    const privacyRows = await db.collection(String(getAdminResource("privacyRequests")!.collection)).limit(500).get();
    for (const row of privacyRows.docs) {
      const data = row.data();
      const created = dateOf(data.createdAt);
      const deadline =
        dateOf(data.deadlineAt ?? data.responseDeadline) ??
        (created
          ? new Date(created.getTime() + privacyResponseDays * 86400000)
          : null);
      if (
        !data.resolvedAt &&
        !["resolved", "closed"].includes(
          String(data.status || "").toLowerCase(),
        ) &&
        due(deadline, 0, privacyDeadlineWindowHours)
      ) {
        const key = `cron:privacy:${row.id}:${new Date().toISOString().slice(0, 10)}`;
        await notify({
          type: "privacy.deadline_approaching",
          sourceCollection: "privacyRequests",
          referenceId: row.id,
          dedupeKey: key,
        });
        sent.push(key);
      }
    }
    const dateChecks: Array<{
      collection: string;
      field: string;
      type:
        | "school.notice_expiring"
        | "cbse.notice_expiring"
        | "career.job_expiring"
        | "calendar.event_upcoming";
      condition: (d: Record<string, unknown>) => boolean;
    }> = [
      {
        collection: "notices",
        field: "expiresAt",
        type: "school.notice_expiring",
        condition: (d) =>
          d.status === "published" ||
          d.published === true ||
          d.isPublished === true,
      },
      {
        collection: "cbse_notices",
        field: "expiresAt",
        type: "cbse.notice_expiring",
        condition: (d) => d.status === "published" && d.isPublished === true,
      },
      {
        collection: "careerJobs",
        field: "closingDate",
        type: "career.job_expiring",
        condition: (d) => d.status === "published" || d.isPublished === true,
      },
      {
        collection: "calendarEvents",
        field: "startDate",
        type: "calendar.event_upcoming",
        condition: (d) =>
          d.status === "published" ||
          d.published === true ||
          d.isPublished === true,
      },
    ];
    for (const check of dateChecks) {
      const rows = await db.collection(check.collection).limit(500).get();
      for (const row of rows.docs) {
        const data = row.data();
        const date = dateOf(data[check.field]);
        if (
          check.condition(data) &&
          due(
            date,
            0,
            check.type === "calendar.event_upcoming"
              ? upcomingEventHours
              : check.type === "career.job_expiring"
                ? expiringJobDays * 24
                : expiringNoticeDays * 24,
          )
        ) {
          const key = `cron:${check.type}:${row.id}:${new Date().toISOString().slice(0, 10)}`;
          await notify({
            type: check.type,
            referenceId: row.id,
            dedupeKey: key,
          });
          sent.push(key);
        }
      }
    }
    return NextResponse.json({ ok: true, evaluated: sent.length });
  } catch (error) {
    void notify({
      type: "system.error",
      referenceId: "notification-cron",
      dedupeKey: `notification-cron-error:${new Date().toISOString().slice(0, 16)}`,
    });
    console.error("Notification cron failed:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
