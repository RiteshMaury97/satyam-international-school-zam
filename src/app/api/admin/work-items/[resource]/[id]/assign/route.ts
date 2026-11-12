import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  authorizeAnyAdminPermission,
  getAdminScopeContext,
  hasAdminPermission,
} from "@/lib/admin-rbac";
import {
  getAdminCollectionName,
  getAdminResource,
} from "@/lib/admin-resource-registry";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { resolveNotificationRecipients } from "@/lib/notifications/service";
import { auditAdminAction } from "@/lib/admin-audit";
import { logActivity } from "@/lib/services/activityLog";
import { requireScopedAccess } from "@/lib/workspace/scope";
import type { AdminPermission } from "@/lib/admin-permissions";

export const runtime = "nodejs";
const paramsSchema = z
  .object({
    resource: z.string().min(1).max(80),
    id: z.string().min(1).max(128),
  })
  .strict();
const bodySchema = z.object({ targetUid: z.string().min(1).max(128) }).strict();

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ resource: string; id: string }> },
) {
  const params = paramsSchema.safeParse(await context.params);
  if (!params.success)
    return NextResponse.json(
      { error: "Record was not found." },
      { status: 404 },
    );
  const definition = getAdminResource(params.data.resource);
  if (!definition || definition.class !== "B")
    return NextResponse.json(
      { error: "Record was not found." },
      { status: 404 },
    );
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Choose an administrator to assign this record to." },
      { status: 400 },
    );
  }
  const parsed = bodySchema.safeParse(rawBody);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose an administrator to assign this record to." },
      { status: 400 },
    );
  const permissions = [
    `${definition.permissionBase}.edit.own`,
    `${definition.permissionBase}.edit.all`,
    `${definition.permissionBase}.manage`,
    `${definition.permissionBase}.assign`,
    `${definition.permissionBase}.resolve`,
    ...(definition.permissionBase.startsWith("careers.")
      ? ["careers.manage"]
      : []),
  ] as AdminPermission[];
  const auth = await authorizeAnyAdminPermission(permissions);
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!getAdminCollectionName(params.data.resource))
    return NextResponse.json(
      { error: "Record was not found." },
      { status: 404 },
    );
  try {
    const db = getFirebaseAdminFirestore();
    const ref = db
      .collection(getAdminCollectionName(params.data.resource)!)
      .doc(params.data.id);
    const snapshot = await ref.get();
    const scopeUser = await getAdminScopeContext(auth.admin);
    if (
      !snapshot.exists ||
      !requireScopedAccess(
        scopeUser,
        definition.permissionBase,
        snapshot.data() ?? {},
        definition.scopeField,
        "B",
      )
    )
      return NextResponse.json(
        { error: "Record was not found." },
        { status: 404 },
      );
    const eligible = await resolveNotificationRecipients(
      `${definition.permissionBase}.view`,
    );
    if (!eligible.some((user) => user.uid === parsed.data.targetUid))
      return NextResponse.json(
        { error: "The selected administrator cannot access this work item." },
        { status: 400 },
      );
    const canEdit = await Promise.all([
      hasAdminPermission(
        auth.admin,
        `${definition.permissionBase}.edit.own` as AdminPermission,
      ),
      hasAdminPermission(
        auth.admin,
        `${definition.permissionBase}.edit.all` as AdminPermission,
      ),
      hasAdminPermission(
        auth.admin,
        `${definition.permissionBase}.manage` as AdminPermission,
      ),
      hasAdminPermission(
        auth.admin,
        `${definition.permissionBase}.assign` as AdminPermission,
      ),
      hasAdminPermission(
        auth.admin,
        `${definition.permissionBase}.resolve` as AdminPermission,
      ),
      definition.permissionBase.startsWith("careers.")
        ? hasAdminPermission(auth.admin, "careers.manage")
        : Promise.resolve(false),
    ]);
    if (!canEdit.some(Boolean))
      return NextResponse.json(
        { error: "Your role cannot assign this record." },
        { status: 403 },
      );
    await ref.update({
      [definition.assignedField]: FieldValue.arrayUnion(parsed.data.targetUid),
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: auth.admin.uid,
    });
    await auditAdminAction(
      auth.admin,
      "work_item.assigned",
      `${params.data.resource}/${params.data.id}`,
      { targetUid: parsed.data.targetUid },
    );
    await logActivity({
      actor: auth.admin,
      category: "submission",
      action: "work_item.assigned",
      targetType: params.data.resource,
      targetId: params.data.id,
      summary: "Assigned a work item",
      request,
      metadata: { assignedToUid: parsed.data.targetUid },
    });
    return NextResponse.json({ assigned: true });
  } catch (error) {
    console.error("Work item assignment failed:", error);
    return NextResponse.json(
      { error: "Record could not be assigned." },
      { status: 500 },
    );
  }
}
