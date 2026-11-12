import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import {
  authorizeAnyAdminPermission,
  getAdminScopeContext,
  hasAdminPermission,
} from "@/lib/admin-rbac";
import { verifyAdminSession } from "@/lib/admin-auth";
import type {
  AdminPermission,
  LegacyAdminPermission,
} from "@/lib/admin-permissions";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { generalEnquirySchema } from "@/lib/contact-form-schemas";
import {
  adminCalendarEventSchema,
  adminLegacyCalendarEventSchema,
  adminDeleteContentQuerySchema,
  adminDisclosureSchema,
  adminGalleryAlbumSchema,
  adminGalleryPhotoRecordSchema,
  adminGalleryPhotoSchema,
  adminGallerySchema,
  adminMediaAssetSchema,
  adminNewsSchema,
  adminNoticeArchiveSchema,
  adminPageSchema,
  adminSchoolNoticeSchema,
  adminSiteSettingsSchema,
  adminStaffSchema,
  adminSubmissionQuerySchema,
  adminSubmissionStatusSchema,
} from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { adminResourceParamsSchema } from "@/lib/validation/api-inputs";
import {
  notify,
  resolveNotificationRecipients,
} from "@/lib/notifications/service";
import { getAdminResource, SUBMISSION_COLLECTIONS } from "@/lib/admin-resource-registry";
import { getScopedDocuments, requireScopedAccess } from "@/lib/workspace/scope";

export const runtime = "nodejs";

const contentCollections = {
  pages: getAdminResource("pages")!.collection as string,
  news: getAdminResource("news")!.collection as string,
  calendarEvents: getAdminResource("calendarEvents")!.collection as string,
  notices: getAdminResource("notices")!.collection as string,
  gallery: getAdminResource("gallery")!.collection as string,
  galleryAlbums: getAdminResource("galleryAlbums")!.collection as string,
  galleryPhotos: getAdminResource("galleryPhotos")!.collection as string,
  staff: getAdminResource("staff")!.collection as string,
  disclosure: getAdminResource("disclosure")!.collection as string,
  mediaAssets: getAdminResource("mediaAssets")!.collection as string,
} as const;

type ContentResource = keyof typeof contentCollections;
const submissionCollections = SUBMISSION_COLLECTIONS;

function isContentResource(value: string): value is ContentResource {
  return Object.hasOwn(contentCollections, value);
}

function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return (value.toDate() as Date).toISOString();
  }
  return typeof value === "string" ? value : "";
}

function serialize(
  id: string,
  data: Record<string, unknown>,
): Record<string, unknown> & {
  id: string;
  createdAt: string;
  updatedAt: string;
} {
  return {
    id,
    ...data,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

function permissionsForResource(
  resource: string,
  operation: "read" | "write" | "delete",
): readonly (AdminPermission | LegacyAdminPermission)[] | null {
  const definition = getAdminResource(resource);
  if (!definition) return null;
  if (resource === "dashboard" && operation === "read")
    return ["overview.view"];
  if (resource === "submissions")
    return operation === "read" ? [] : ["submissions.enquiries.manage"];
  if (resource === "submission-status") {
    if (operation === "read") return [];
    const collections = definition.collection;
    if (!Array.isArray(collections)) return null;
    return collections.flatMap((collection) => {
      const base = getAdminResource(collection)?.permissionBase;
      if (!base) return [];
      return [`${base}.manage`, ...(base.endsWith("complaints") || base.endsWith("privacy") ? [`${base}.resolve`] : [])] as AdminPermission[];
    });
  }
  if (resource === "settings")
    return operation === "read" ? ["settings.view"] : ["settings.manage"];
  if (!isContentResource(resource)) return null;
  const base = definition.permissionBase;
  if (resource === "staff" || resource === "disclosure" || resource === "mediaAssets")
    return operation === "read" && resource !== "staff"
      ? [`${base}.view` as AdminPermission]
      : [`${base}.manage` as AdminPermission];
  return operation === "read"
    ? [`${base}.view` as AdminPermission]
    : operation === "delete"
      ? [`${base}.delete` as AdminPermission]
      : [`${base}.create` as AdminPermission, `${base}.edit` as AdminPermission];
}

async function requireAdmin(
  permissions: readonly (AdminPermission | LegacyAdminPermission)[],
  allowSessionOnly = false,
  requireAll = false,
) {
  if (!permissions.length) {
    if (!allowSessionOnly)
      return {
        response: NextResponse.json(
          { error: "Your role does not allow this action." },
          { status: 403 },
        ),
      };
    const admin = await verifyAdminSession();
    return admin
      ? { admin }
      : {
          response: NextResponse.json(
            { error: "Your administrator session has expired." },
            { status: 401 },
          ),
        };
  }
  if (requireAll) {
    const admin = await verifyAdminSession();
    if (!admin)
      return {
        response: NextResponse.json(
          { error: "Your administrator session has expired." },
          { status: 401 },
        ),
      };
    for (const permission of permissions) {
      if (!(await hasAdminPermission(admin, permission)))
        return {
          response: NextResponse.json(
            { error: "Your role does not allow this action." },
            { status: 403 },
          ),
        };
    }
    return { admin };
  }
  const authorization = await authorizeAnyAdminPermission(permissions);
  if ("status" in authorization) {
    return {
      response: NextResponse.json(
        { error: authorization.error },
        { status: authorization.status },
      ),
    };
  }
  return { admin: authorization.admin };
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const resourceResult = adminResourceParamsSchema.safeParse(
    await context.params,
  );
  if (!resourceResult.success)
    return NextResponse.json(
      { error: "Unknown admin resource." },
      { status: 404 },
    );
  const { resource } = resourceResult.data;
  if (!getAdminResource(resource))
    return NextResponse.json(
      { error: "Unknown admin resource." },
      { status: 404 },
    );
  const permissions = permissionsForResource(resource, "read");
  if (!permissions)
    return NextResponse.json(
      { error: "Unknown admin resource." },
      { status: 404 },
    );
  const auth = await requireAdmin(permissions, resource === "submissions");
  if ("response" in auth) return auth.response;

  const db = getFirebaseAdminFirestore();
  const scopeUser = await getAdminScopeContext(auth.admin);
  const url = new URL(request.url);

  try {
    if (resource === "dashboard") {
      const canViewSubmissions = await hasAdminPermission(
        auth.admin,
        "submissions",
      );
      const collectionCounts = canViewSubmissions
        ? await Promise.all(
            submissionCollections.map(async (collection) => {
              const definition = getAdminResource(collection)!;
              const [total, fresh, contacted, closed] = await Promise.all([
                getScopedDocuments(db.collection(collection), scopeUser, definition),
                getScopedDocuments(db.collection(collection).where("status", "==", "new"), scopeUser, definition),
                getScopedDocuments(db.collection(collection).where("status", "==", "contacted"), scopeUser, definition),
                getScopedDocuments(db.collection(collection).where("status", "==", "closed"), scopeUser, definition),
              ]);
              return {
                total: total.length,
                new: fresh.length,
                contacted: contacted.length,
                closed: closed.length,
              };
            }),
          )
        : submissionCollections.map(() => ({
            total: 0,
            new: 0,
            contacted: 0,
            closed: 0,
          }));
      let latest: Record<string, unknown>[] = [];
      if (canViewSubmissions) {
        const latestSnapshots = await Promise.all(
          submissionCollections.map((collection) => getScopedDocuments(
            db.collection(collection).orderBy("createdAt", "desc").limit(10),
            scopeUser,
            getAdminResource(collection)!,
          )),
        );
        latest = latestSnapshots
          .flatMap((snapshot, index) =>
            snapshot.map((doc) =>
              serialize(doc.id, {
                ...doc.data(),
                submissionType: submissionCollections[index],
              }),
            ),
          )
          .sort(
            (a, b) =>
              Date.parse(String(b.createdAt)) - Date.parse(String(a.createdAt)),
          )
          .slice(0, 10);
      }

      return NextResponse.json({
        counts: {
          admissions: collectionCounts[0].total,
          enquiries: collectionCounts[1].total,
          parentComplaints: collectionCounts[2].total,
          studentComplaints: collectionCounts[3].total,
          privacyRequests: collectionCounts[4].total,
          total: collectionCounts.reduce((sum, item) => sum + item.total, 0),
          new: collectionCounts.reduce((sum, item) => sum + item.new, 0),
          contacted: collectionCounts.reduce(
            (sum, item) => sum + item.contacted,
            0,
          ),
          closed: collectionCounts.reduce((sum, item) => sum + item.closed, 0),
        },
        byType: Object.fromEntries(
          submissionCollections.map((collection, index) => [
            collection,
            collectionCounts[index],
          ]),
        ),
        latest,
      });
    }

    if (resource === "submissions") {
      const parsedQuery = adminSubmissionQuerySchema.safeParse(
        Object.fromEntries(url.searchParams.entries()),
      );
      if (!parsedQuery.success)
        return validationErrorResponse(parsedQuery.error);
      const { search: rawSearch, status, type } = parsedQuery.data;
      const search = rawSearch.toLowerCase();
      const selectedCollections = type
        ? type === "contactEnquiries"
          ? (["generalEnquiries", "admissionEnquiries"] as const)
          : [type as (typeof submissionCollections)[number]]
        : submissionCollections;
      const allowedCollections = [] as (typeof submissionCollections)[number][];
      for (const collection of selectedCollections) {
        const permissionBase = getAdminResource(collection)!.permissionBase;
        if (await hasAdminPermission(auth.admin, `${permissionBase}.view` as AdminPermission))
          allowedCollections.push(collection);
      }
      if (type && !allowedCollections.length)
        return NextResponse.json(
          { error: "Your role does not allow viewing those submissions." },
          { status: 403 },
        );
      if (!type && !allowedCollections.length)
        return NextResponse.json(
          { error: "Your role does not allow viewing submissions." },
          { status: 403 },
        );
      const snapshots = await Promise.all(allowedCollections.map((collection) =>
        getScopedDocuments(
          db.collection(collection).orderBy("createdAt", "desc"),
          scopeUser,
          getAdminResource(collection)!,
        ),
      ));
      const records = snapshots
        .flatMap((snapshot, index) =>
          snapshot.map((doc) =>
            serialize(doc.id, {
              ...doc.data(),
              submissionType: allowedCollections[index],
            }),
          ),
        )
        .sort(
          (a, b) =>
            Date.parse(String(b.createdAt)) - Date.parse(String(a.createdAt)),
        );

      const filtered = records.filter((record) => {
        const statusMatch = status === "all" || record.status === status;
        const text = Object.entries(record)
          .filter(([key]) => !["hashedIp"].includes(key))
          .map(([, value]) => String(value ?? ""))
          .join(" ")
          .toLowerCase();
        return statusMatch && (!search || text.includes(search));
      });
      return NextResponse.json({ submissions: filtered });
    }

    if (resource === "settings") {
      const snapshot = await db.collection("settings").doc("site").get();
      return NextResponse.json({
        settings: snapshot.exists ? snapshot.data() : {},
      });
    }

    if (isContentResource(resource)) {
      const snapshot = await db
        .collection(contentCollections[resource])
        .orderBy("updatedAt", "desc")
        .limit(200)
        .get()
        .catch(async () =>
          db.collection(contentCollections[resource]).limit(200).get(),
        );
      return NextResponse.json({
        items: await Promise.all(snapshot.docs.map(async (doc) => {
          const data = doc.data();
          if (resource === "staff") {
            const privateDetails = await doc.ref.collection("private").doc("details").get();
            return serialize(doc.id, { ...data, ...(privateDetails.data() ?? {}) });
          }
          return serialize(doc.id, data);
        })),
      });
    }

    return NextResponse.json(
      { error: "Unknown admin resource." },
      { status: 404 },
    );
  } catch (error) {
    console.error("Admin data read failed:", error);
    return NextResponse.json(
      { error: "The requested school data could not be loaded." },
      { status: 500 },
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const resourceResult = adminResourceParamsSchema.safeParse(
    await context.params,
  );
  if (!resourceResult.success)
    return NextResponse.json(
      { error: "Unknown admin resource." },
      { status: 404 },
    );
  const { resource } = resourceResult.data;
  if (!getAdminResource(resource))
    return NextResponse.json(
      { error: "Unknown admin resource." },
      { status: 404 },
    );
  const permissions = permissionsForResource(resource, "write");
  if (!permissions)
    return NextResponse.json(
      { error: "Unknown admin resource." },
      { status: 404 },
    );
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Provide valid JSON data." },
      { status: 400 },
    );
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "The submitted data is invalid." },
      { status: 400 },
    );
  }

  let data = body as Record<string, unknown>;
  const validationSchemas = {
    settings: adminSiteSettingsSchema,
    "submission-status": adminSubmissionStatusSchema,
    calendarEvents: adminCalendarEventSchema.or(adminLegacyCalendarEventSchema),
    gallery: adminGallerySchema,
    galleryAlbums: adminGalleryAlbumSchema,
    galleryPhotos: adminGalleryPhotoRecordSchema,
    staff: adminStaffSchema,
    mediaAssets: adminMediaAssetSchema,
    disclosure: adminDisclosureSchema,
    notices: adminSchoolNoticeSchema.or(adminNoticeArchiveSchema),
    pages: adminPageSchema,
    news: adminNewsSchema,
  } as const;
  if (resource in validationSchemas) {
    const schema =
      validationSchemas[resource as keyof typeof validationSchemas];
    const parsed = schema.safeParse(data);
    if (!parsed.success) return validationErrorResponse(parsed.error);
    data = parsed.data as Record<string, unknown>;
  }
  const effectivePermissions =
    resource === "submission-status" && typeof data.collection === "string"
      ? getAdminResource(data.collection)
        ? [`${getAdminResource(data.collection)!.permissionBase}.${getAdminResource(data.collection)!.permissionBase.endsWith("complaints") || getAdminResource(data.collection)!.permissionBase.endsWith("privacy") ? "resolve" : "manage"}` as AdminPermission]
        : permissions
      : isContentResource(resource) &&
          resource !== "mediaAssets" &&
          !["staff", "disclosure"].includes(resource)
        ? permissions.filter((permission) =>
            typeof data.id === "string"
              ? permission.endsWith(".edit")
              : permission.endsWith(".create"),
          )
        : resource === "mediaAssets" && data.folder === "sis-school/notices"
          ? (["notices.create", "notices.edit"] as const)
          : resource === "mediaAssets" && data.folder === "sis-school/teachers"
            ? (["academics.teachers.manage"] as const)
            : resource === "mediaAssets" &&
                data.folder === "sis-school/cbse-curriculum"
              ? ([
                  "academics.cbseCurriculum.manage",
                  "academics.cbseSyllabus.manage",
                ] as const)
              : permissions;
  const publicationResources = [
    "pages",
    "news",
    "notices",
    "gallery",
    "galleryAlbums",
    "galleryPhotos",
    "calendarEvents",
  ];
  const isPublicationResource = publicationResources.includes(resource);
  const existingRecord =
    isPublicationResource &&
    isContentResource(resource) &&
    resource !== "mediaAssets" &&
    typeof data.id === "string"
      ? await getFirebaseAdminFirestore()
          .collection(contentCollections[resource])
          .doc(data.id)
          .get()
      : null;
  const currentPublic =
    existingRecord?.exists === true &&
    (existingRecord.data()?.status === "published" ||
      existingRecord.data()?.published === true ||
      existingRecord.data()?.isPublished === true);
  const hasPublicationState = ["status", "published", "isPublished"].some(
    (key) => Object.hasOwn(data, key),
  );
  const requestedPublic =
    data.status === "published" ||
    data.published === true ||
    data.isPublished === true;
  const nextPublic = hasPublicationState ? requestedPublic : currentPublic;
  const requiresPublish = isPublicationResource && currentPublic !== nextPublic;
  const publishPermission = `${getAdminResource(resource)?.permissionBase ?? "notices"}.publish` as AdminPermission;
  const requiredPermissions = requiresPublish
    ? [...effectivePermissions, publishPermission]
    : effectivePermissions;
  const auth = await requireAdmin(requiredPermissions, false, requiresPublish);
  if ("response" in auth) return auth.response;
  const db = getFirebaseAdminFirestore();
  const scopeUser = await getAdminScopeContext(auth.admin);

  try {
    if (resource === "submissions") {
      const parsed = generalEnquirySchema.safeParse({ ...data, website: "" });
      if (!parsed.success) {
        return NextResponse.json(
          {
            error:
              parsed.error.issues[0]?.message ?? "Check the enquiry fields.",
          },
          { status: 400 },
        );
      }
      const { website, ...fields } = parsed.data;
      void website;
      const saved = await db.collection("generalEnquiries").add({
        ...fields,
        status: "new",
        createdAt: FieldValue.serverTimestamp(),
        createdBy: auth.admin.uid,
        updatedAt: FieldValue.serverTimestamp(),
      });
      void notify({
        type: "enquiry.submitted",
        referenceId: saved.id,
        dedupeKey: `enquiry:${saved.id}`,
        actorUid: auth.admin.uid,
      });
      await auditAdminAction(
        auth.admin,
        "submission.created",
        `generalEnquiries/${saved.id}`,
      );
      return NextResponse.json({ saved: true, id: saved.id }, { status: 201 });
    }

    if (resource === "submission-status") {
      const { id, collection, status } = data;
      const selectedCollection = typeof collection === "string" ? collection : "";
      const recordId = typeof id === "string" ? id : "";
      const recordSnapshot = selectedCollection && recordId
        ? await db.collection(selectedCollection).doc(recordId).get()
        : null;
      const scopedDefinition = getAdminResource(selectedCollection);
      if (!recordSnapshot?.exists || !scopedDefinition || !requireScopedAccess(
        scopeUser,
        scopedDefinition.permissionBase,
        recordSnapshot.data() ?? {},
        scopedDefinition.scopeField,
        "B",
      )) return NextResponse.json({ error: "Submission was not found." }, { status: 404 });
      if (data.action === "assign") {
        if (
          typeof id !== "string" ||
          typeof collection !== "string" ||
          typeof data.assignedTo !== "string"
        )
          return NextResponse.json(
            { error: "A valid complaint and administrator are required." },
            { status: 400 },
          );
        const assignees = await resolveNotificationRecipients(
          "submissions.complaints.view",
        );
        if (!assignees.some((recipient) => recipient.uid === data.assignedTo))
          return NextResponse.json(
            { error: "The selected administrator cannot review complaints." },
            { status: 400 },
          );
        await db
          .collection(collection)
          .doc(id)
          .update({
            assignedTo: data.assignedTo,
            assignedToUid: FieldValue.arrayUnion(data.assignedTo),
            assignedAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
            updatedBy: auth.admin.uid,
          });
        await auditAdminAction(
          auth.admin,
          "complaint.assigned",
          `${collection}/${id}`,
        );
        void notify({
          type: "complaint.assigned",
          sourceCollection: collection,
          referenceId: id,
          recipientUid: data.assignedTo,
          dedupeKey: `complaint-assigned:${id}:${data.assignedTo}:${Date.now()}`,
          actorUid: auth.admin.uid,
        });
        return NextResponse.json({ saved: true });
      }
      if (data.action === "add-note") {
        if (
          typeof id !== "string" ||
          !submissionCollections.includes(
            collection as (typeof submissionCollections)[number],
          ) ||
          typeof data.note !== "string" ||
          !data.note.trim() ||
          data.note.trim().length > 1000
        ) {
          return NextResponse.json(
            { error: "Enter a note of up to 1,000 characters." },
            { status: 400 },
          );
        }
        await db
          .collection(collection as string)
          .doc(id)
          .update({
            adminNotes: FieldValue.arrayUnion({
              note: data.note.trim(),
              author: auth.admin.email || auth.admin.uid,
              createdAt: new Date().toISOString(),
            }),
            updatedAt: FieldValue.serverTimestamp(),
          });
        await auditAdminAction(
          auth.admin,
          "submission.note_added",
          `${collection}/${id}`,
        );
        return NextResponse.json({ saved: true });
      }
      if (
        typeof id !== "string" ||
        typeof collection !== "string" ||
        typeof status !== "string"
      )
        return NextResponse.json(
          {
            error: "A valid submission ID, collection and status are required.",
          },
          { status: 400 },
        );
      const submissionRef = db.collection(collection).doc(id);
      const beforeSubmission = await submissionRef.get();
      await db
        .collection(collection as string)
        .doc(id)
        .update({
          status,
          updatedAt: FieldValue.serverTimestamp(),
        });
      await auditAdminAction(
        auth.admin,
        "submission.status_changed",
        `${collection}/${id}`,
        { status: String(status) },
      );
      const statusKey = String(status).toLowerCase();
      let notificationType:
        | "admission.status_changed"
        | "privacy.status_changed"
        | "complaint.resolved"
        | "complaint.escalated"
        | null = null;
      if (collection === "admissionEnquiries")
        notificationType = "admission.status_changed";
      else if (collection === "privacyRequests")
        notificationType = "privacy.status_changed";
      else if (
        collection === "parentComplaints" ||
        collection === "studentComplaints"
      )
        notificationType =
          statusKey === "resolved" || statusKey === "closed"
            ? "complaint.resolved"
            : statusKey === "escalated"
              ? "complaint.escalated"
              : null;
      if (notificationType && beforeSubmission.data()?.status !== status)
        void notify({
          type: notificationType,
          sourceCollection: collection,
          referenceId: id,
          dedupeKey: `submission-status:${collection}:${id}:${String(beforeSubmission.data()?.status || "initial")}:${statusKey}:${Date.now()}`,
          actorUid: auth.admin.uid,
        });
      return NextResponse.json({ saved: true });
    }

    if (resource === "settings") {
      await db
        .collection("settings")
        .doc("site")
        .set(
          {
            ...data,
            updatedAt: FieldValue.serverTimestamp(),
            updatedBy: auth.admin.uid,
          },
          { merge: true },
        );
      await auditAdminAction(auth.admin, "settings.updated", "settings/site");
      void notify({
        type: "settings.changed",
        referenceId: "site",
        dedupeKey: `settings:site:${Date.now()}`,
        actorUid: auth.admin.uid,
      });
      return NextResponse.json({ saved: true, id: "site" });
    }

    if (isContentResource(resource)) {
      const id =
        typeof data.id === "string" && data.id.trim()
          ? data.id.trim()
          : db.collection(contentCollections[resource]).doc().id;
      const { id: recordId, photosJson, ...fields } = data;
      void recordId;
      if (resource === "gallery" && typeof photosJson === "string") {
        let photos: unknown;
        try {
          photos = JSON.parse(photosJson);
        } catch {
          return NextResponse.json(
            { error: "Photos must be valid JSON." },
            { status: 400 },
          );
        }
        if (!Array.isArray(photos)) {
          return NextResponse.json(
            { error: "Photos must be a JSON array." },
            { status: 400 },
          );
        }
        for (const photo of photos) {
          const parsedPhoto = adminGalleryPhotoSchema.safeParse(photo);
          if (!parsedPhoto.success)
            return validationErrorResponse(parsedPhoto.error);
        }
        fields.photos = photos;
      }
      await db
        .collection(contentCollections[resource])
        .doc(id)
        .set(
          resource === "staff"
            ? {
                name: fields.name,
                status: fields.status,
                published: fields.published,
                updatedAt: FieldValue.serverTimestamp(),
                updatedBy: auth.admin.uid,
              }
            : { ...fields, updatedAt: FieldValue.serverTimestamp(), updatedBy: auth.admin.uid },
          { merge: true },
        );
      if (resource === "staff") {
        const privateKeys = ["role", "department", "qualification", "experience", "photoAlt", "photoUrl", "photoPublicId"];
        await db.collection("staff").doc(id).update(Object.fromEntries(privateKeys.map((key) => [key, FieldValue.delete()])));
        await db.collection("staff").doc(id).collection("private").doc("details").set(Object.fromEntries(privateKeys.filter((key) => Object.hasOwn(fields, key)).map((key) => [key, fields[key]])), { merge: true });
        if (requestedPublic) {
          await db.collection("staffPublic").doc(id).set({
            name: fields.name,
            designation: fields.role,
            subject: fields.department,
            photo: fields.photoUrl,
          });
        } else {
          await db.collection("staffPublic").doc(id).delete().catch(() => undefined);
        }
      }
      await auditAdminAction(auth.admin, "content.saved", `${resource}/${id}`);
      const wasPublic =
        existingRecord?.exists === true &&
        (existingRecord.data()?.status === "published" ||
          existingRecord.data()?.published === true ||
          existingRecord.data()?.isPublished === true);
      if (
        (resource === "notices" || resource === "news") &&
        requestedPublic &&
        !wasPublic
      )
        void notify({
          type: "school.notice_published",
          referenceId: id,
          dedupeKey: `school-notice:${id}:published`,
          actorUid: auth.admin.uid,
        });
      if (resource === "calendarEvents" && requestedPublic && !wasPublic)
        void notify({
          type: "calendar.event_published",
          referenceId: id,
          dedupeKey: `calendar-event:${id}:published`,
          actorUid: auth.admin.uid,
        });
      if (resource === "staff")
        void notify({
          type: "staff.changed",
          referenceId: id,
          dedupeKey: `staff:${id}:${Date.now()}`,
          actorUid: auth.admin.uid,
        });
      return NextResponse.json({ saved: true, id });
    }

    return NextResponse.json(
      { error: "This admin resource cannot be saved." },
      { status: 404 },
    );
  } catch (error) {
    void notify({
      type: "system.error",
      referenceId: resource,
      dedupeKey: `system-error:${resource}:${new Date().toISOString().slice(0, 16)}`,
      actorUid: auth.admin.uid,
    });
    console.error("Admin data save failed:", error);
    return NextResponse.json(
      { error: "The changes could not be saved. Please try again." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const resourceResult = adminResourceParamsSchema.safeParse(
    await context.params,
  );
  if (!resourceResult.success)
    return NextResponse.json(
      { error: "Unknown admin resource." },
      { status: 404 },
    );
  const { resource } = resourceResult.data;
  if (!getAdminResource(resource))
    return NextResponse.json(
      { error: "Unknown admin resource." },
      { status: 404 },
    );
  const permissions = permissionsForResource(resource, "delete");
  if (!permissions)
    return NextResponse.json(
      { error: "This item cannot be deleted." },
      { status: 404 },
    );
  const auth = await requireAdmin(permissions);
  if ("response" in auth) return auth.response;

  if (!isContentResource(resource)) {
    return NextResponse.json(
      { error: "This item cannot be deleted." },
      { status: 404 },
    );
  }

  const parsedQuery = adminDeleteContentQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams.entries()),
  );
  if (!parsedQuery.success) return validationErrorResponse(parsedQuery.error);
  const { id } = parsedQuery.data;

  try {
    const deleteRef = getFirebaseAdminFirestore().collection(contentCollections[resource]).doc(id);
    await deleteRef.delete();
    if (resource === "staff") {
      await Promise.all([
        deleteRef.collection("private").doc("details").delete(),
        getFirebaseAdminFirestore().collection("staffPublic").doc(id).delete(),
      ]);
    }
    await auditAdminAction(auth.admin, "content.deleted", `${resource}/${id}`);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Admin item delete failed:", error);
    return NextResponse.json(
      { error: "The item could not be deleted." },
      { status: 500 },
    );
  }
}
