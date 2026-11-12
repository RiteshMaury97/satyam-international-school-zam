import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { logActivity } from "@/lib/services/activityLog";
import { csvCell, csvExportRowLimit } from "@/lib/csv-export";

export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const access = await authorizeAdminPermission(
    request.nextUrl.searchParams.get("format") === "csv"
      ? "activity.export"
      : "activity.view",
  );
  if ("status" in access)
    return NextResponse.json(
      { error: access.error },
      { status: access.status },
    );
  try {
    const params = request.nextUrl.searchParams;
    const uid = params.get("uid")?.slice(0, 128);
    const category = params.get("category")?.slice(0, 40);
    const status = params.get("status")?.slice(0, 20);
    const action = params.get("action")?.slice(0, 100);
    const roleId = params.get("role")?.slice(0, 128);
    const ip = params.get("ip")?.slice(0, 80)?.toLowerCase();
    const search = params.get("q")?.slice(0, 100)?.toLowerCase();
    const from = params.get("from");
    const to = params.get("to");
    const fromTime = from ? Date.parse(from) : Number.NaN;
    const toTime = to ? Date.parse(to) + 24 * 60 * 60 * 1000 - 1 : Number.NaN;
    const allTime = params.get("all") === "1";
    const rangeStart = allTime
      ? new Date(0)
      : Number.isFinite(fromTime)
      ? new Date(fromTime)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const rangeEnd = Number.isFinite(toTime)
      ? new Date(toTime)
      : new Date();
    const cursor = params.get("cursor");
    const exportCsv = params.get("format") === "csv";
    const exportLimit = csvExportRowLimit();
    const db = getFirebaseAdminFirestore();
    let query = db
      .collection("activityLogs")
      .where("createdAt", ">=", rangeStart)
      .where("createdAt", "<=", rangeEnd)
      .orderBy("createdAt", "desc")
      .limit(exportCsv ? exportLimit : 50);
    if (uid) query = query.where("actorUid", "==", uid) as typeof query;
    if (category)
      query = query.where("category", "==", category) as typeof query;
    if (cursor) {
      const doc = await db.collection("activityLogs").doc(cursor).get();
      if (doc.exists) query = query.startAfter(doc);
    }
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const [snapshot, users, sessions, todayActivity, rangeActivity, selectedSessions] =
      await Promise.all([
        query.get(),
        getFirebaseAdminAuth().listUsers(1000),
        db
          .collection("adminSessions")
          .where("expiresAt", ">", Date.now())
          .get(),
        db
          .collection("activityLogs")
          .where("createdAt", ">=", todayStart)
          .get(),
        cursor
          ? Promise.resolve(null)
          : db
              .collection("activityLogs")
              .where("createdAt", ">=", rangeStart)
              .where("createdAt", "<=", rangeEnd)
              .get(),
        uid
          ? db.collection("adminSessions").where("uid", "==", uid).get()
          : Promise.resolve(null),
      ]);
    const allRows: Array<Record<string, unknown>> = snapshot.docs.map(
      (doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.().toISOString?.() ?? "",
      }),
    );
    const matchesFilters = (row: Record<string, unknown>) => {
      const time = Date.parse(String(row.createdAt ?? ""));
      return (
        (!uid || row.actorUid === uid) &&
        (!category || row.category === category) &&
        (!status || row.status === status) &&
        (!action || row.action === action) &&
        (!roleId || (Array.isArray(row.actorRoleIds) && row.actorRoleIds.includes(roleId))) &&
        (!ip ||
          String(row.ip ?? "")
            .toLowerCase()
            .includes(ip)) &&
        (!Number.isFinite(fromTime) || time >= fromTime) &&
        (!Number.isFinite(toTime) || time <= toTime) &&
        (!search ||
          [
            row.actorUsername,
            row.actorUid,
            row.category,
            row.action,
            row.summary,
            row.targetId,
            row.targetType,
          ].some((value) =>
            String(value ?? "")
              .toLowerCase()
              .includes(search),
          ))
      );
    };
    const filteredRows = allRows.filter(matchesFilters);
    const scopedActivity = (rangeActivity?.docs ?? [])
      .map((doc) => doc.data())
      .filter(matchesFilters);
    const rows = filteredRows.slice(0, exportCsv ? exportLimit : 50);
    const loginsToday = todayActivity.docs.filter(
      (doc) => doc.data().action === "login.success",
    ).length;
    const failedLoginsToday = todayActivity.docs.filter(
      (doc) => doc.data().status === "failure",
    ).length;
    const adminUsers = users.users.filter(
      (user) =>
        user.customClaims?.admin === true ||
        user.customClaims?.superadmin === true,
    );
    const profiles = await Promise.all(
      adminUsers.map((user) => db.collection("users").doc(user.uid).get()),
    );
    await logActivity({
      actor: access.admin,
      category: "security",
      action: exportCsv ? "activity.export" : "activity.view",
      targetType: "activity",
      targetId: uid ?? "all",
      summary: exportCsv
        ? "Exported system activity"
        : "Viewed system activity",
      request,
      metadata: exportCsv
        ? { uid: uid ?? "all", category: category ?? "all", status: status ?? "all", action: action ?? "all", hasSearch: Boolean(search), hasIpFilter: Boolean(ip), hasDateRange: Boolean(from || to), count: rows.length }
        : { count: rows.length },
    });
    if (exportCsv) {
      const columns = [
        "createdAt",
        "actorUsername",
        "actorUid",
        "category",
        "action",
        "targetType",
        "targetId",
        "summary",
        "ip",
        "status",
      ] as const;
      const csv = [
        columns.join(","),
        ...rows.map((row) => columns.map((key) => csvCell(row[key])).join(",")),
      ].join("\r\n");
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": "attachment; filename=system-activity.csv",
          "Cache-Control": "no-store",
        },
      });
    }
    return NextResponse.json({
      rows,
      nextCursor: snapshot.docs.length
        ? snapshot.docs[snapshot.docs.length - 1].id
        : null,
      users: adminUsers.map((user, index) => ({
        uid: user.uid,
        username: String(profiles[index].data()?.username ?? ""),
        email: user.email ?? "",
        displayName: user.displayName ?? "",
        roleIds: Array.isArray(profiles[index].data()?.roleIds)
          ? profiles[index].data()?.roleIds.filter((role: unknown): role is string => typeof role === "string")
          : [],
      })),
      selectedUser: uid
        ? (() => {
            const index = adminUsers.findIndex((user) => user.uid === uid);
            const profile = index >= 0 ? (profiles[index].data() ?? {}) : {};
            return {
              lastLoginAt:
                profile.lastLoginAt?.toDate?.()?.toISOString?.() ?? "",
              failedLoginCount: Number(profile.failedLoginCount ?? 0),
              lockedUntil: Number(profile.lockedUntil ?? 0),
              sessions:
                selectedSessions?.docs.map((doc) => ({
                  id: doc.id,
                  device: String(doc.data().deviceLabel ?? "Browser"),
                  ip: String(doc.data().ip ?? ""),
                  createdAt: Number(doc.data().createdAt ?? 0),
                  lastActiveAt: Number(doc.data().lastActiveAt ?? 0),
                  revoked: Boolean(doc.data().revokedAt),
                })) ?? [],
            };
          })()
        : null,
      summary: {
        totalActivities: scopedActivity.length,
        uniqueUsers: new Set(scopedActivity.map((row) => String(row.actorUid ?? "")).filter(Boolean)).size,
        successfulActions: scopedActivity.filter((row) => row.status === "success").length,
        failedBlocked: scopedActivity.filter((row) => row.status !== "success").length,
        loginsToday,
        failedLoginsToday,
        activeSessions: sessions.size,
        lockedAccounts: profiles.filter(
          (profile) => Number(profile.data()?.lockedUntil ?? 0) > Date.now(),
        ).length,
        topActions: Object.entries(
          rows.reduce<Record<string, number>>((counts, row) => {
            const key = String(row.action ?? "unknown");
            counts[key] = (counts[key] ?? 0) + 1;
            return counts;
          }, {}),
        )
          .sort((left, right) => right[1] - left[1])
          .slice(0, 5),
      },
    });
  } catch (error) {
    console.error(
      "Activity query failed.",
      {
        name: error instanceof Error ? error.name : "unknown",
        code:
          error && typeof error === "object" && "code" in error
            ? error.code
            : undefined,
      },
    );
    return NextResponse.json(
      { error: "Activity could not be loaded." },
      { status: 500 },
    );
  }
}
