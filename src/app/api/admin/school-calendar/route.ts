import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { authorizeAdminPermission, authorizeAllAdminPermissions } from "@/lib/admin-rbac";
import { auditAdminAction } from "@/lib/admin-audit";
import {
  listCalendarEvents,
  saveCalendarEvent,
  deleteCalendarEvents,
  updateCalendarEvents,
} from "@/lib/services/schoolCalendarService";
import { adminCalendarEventSchema } from "@/lib/validation/admin";
import { notify } from "@/lib/notifications/service";

export const runtime = "nodejs";
const bulkSchema = z
  .object({
    action: z.enum([
      "delete",
      "publish",
      "unpublish",
      "activate",
      "deactivate",
    ]),
    ids: z.array(z.string().trim().min(1).max(128)).min(1).max(500),
  })
  .strict();

function refreshCalendar() {
  revalidateTag("school-calendar");
  revalidatePath("/school-info/academic-calendar");
}

export async function GET() {
  const auth = await authorizeAdminPermission("calendar.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    return NextResponse.json({ items: await listCalendarEvents() });
  } catch (error) {
    console.error("School calendar could not be loaded:", error);
    return NextResponse.json(
      { error: "School calendar could not be loaded." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Provide valid JSON data." },
      { status: 400 },
    );
  }

  if (
    typeof body === "object" &&
    body !== null &&
    "action" in body &&
    (body as { action?: unknown }).action !== "save"
  ) {
    const parsedBulk = bulkSchema.safeParse(body);
    if (!parsedBulk.success)
      return NextResponse.json(
        {
          error:
            parsedBulk.error.issues[0]?.message ||
            "Choose events and a valid action.",
        },
        { status: 400 },
      );
    const { action, ids } = parsedBulk.data;
    const permission = action === "delete" ? "calendar.delete" : action === "publish" || action === "unpublish" ? "calendar.publish" : "calendar.edit";
    const auth = await authorizeAdminPermission(permission);
    if ("status" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
    try {
      if (action === "delete") await deleteCalendarEvents(ids);
      else if (action === "publish")
        await updateCalendarEvents(ids, { isPublished: true });
      else if (action === "unpublish")
        await updateCalendarEvents(ids, { isPublished: false });
      else if (action === "activate")
        await updateCalendarEvents(ids, { isActive: true });
      else await updateCalendarEvents(ids, { isActive: false });
      await auditAdminAction(
        auth.admin,
        `school_calendar.${action}`,
        "calendarEvents",
        { count: ids.length },
      );
      if (action === "publish") void notify({ type: "calendar.event_published", referenceId: ids[0], dedupeKey: `calendar-bulk-publish:${ids.slice().sort().join(",")}`, actorUid: auth.admin.uid, digestCount: ids.length });
      refreshCalendar();
      return NextResponse.json({ saved: true });
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error ? error.message : "Calendar action failed.",
        },
        { status: 400 },
      );
    }
  }

  const input =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : {};
  const parsed = adminCalendarEventSchema.safeParse(input);
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Check the event fields." },
      { status: 400 },
    );
  const existing = parsed.data.id
    ? await getFirebaseAdminFirestore().collection("calendarEvents").doc(parsed.data.id).get()
    : null;
  const isExisting = existing?.exists === true;
  const currentlyPublished = existing?.data()?.isPublished === true;
  const publicationChanged = isExisting ? currentlyPublished !== parsed.data.isPublished : parsed.data.isPublished;
  const basePermission = isExisting ? "calendar.edit" : "calendar.create";
  const required = publicationChanged ? [basePermission, "calendar.publish"] as const : [basePermission] as const;
  const auth = required.length > 1
    ? await authorizeAllAdminPermissions(required)
    : await authorizeAdminPermission(required[0]);
  if ("status" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const saved = await saveCalendarEvent(parsed.data, auth.admin);
    await auditAdminAction(
      auth.admin,
      saved.created
        ? "school_calendar.event_created"
        : "school_calendar.event_updated",
      saved.id,
    );
    if (publicationChanged && parsed.data.isPublished) void notify({ type: "calendar.event_published", referenceId: saved.id, dedupeKey: `calendar-published:${saved.id}`, actorUid: auth.admin.uid });
    refreshCalendar();
    return NextResponse.json(
      { saved: true, id: saved.id },
      { status: saved.created ? 201 : 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Calendar event could not be saved.",
      },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await authorizeAdminPermission("calendar.delete");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Provide event IDs." }, { status: 400 });
  }
  const parsed = z
    .object({ ids: z.array(z.string().trim().min(1).max(128)).min(1).max(500) })
    .safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Select up to 500 calendar events." },
      { status: 400 },
    );
  try {
    await deleteCalendarEvents(parsed.data.ids);
    await auditAdminAction(
      auth.admin,
      "school_calendar.events_deleted",
      "calendarEvents",
      { count: parsed.data.ids.length },
    );
    refreshCalendar();
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Events could not be deleted.",
      },
      { status: 400 },
    );
  }
}
