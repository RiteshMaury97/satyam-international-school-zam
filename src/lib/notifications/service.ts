import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminFirestore,
} from "@/lib/firebase-admin";
import { getAdminAccess } from "@/lib/admin-rbac";
import { NOTIFICATION_TYPES, type NotificationTypeKey } from "./registry";
import { filterNotificationRecipients, notificationDedupeId } from "./logic";
import { requireScopedAccess } from "@/lib/workspace/scope";
import {
  getAdminCollectionName,
  getAdminResource,
} from "@/lib/admin-resource-registry";

export type NotifyInput = {
  type: NotificationTypeKey;
  referenceId?: string;
  dedupeKey: string;
  actorUid?: string;
  recipientUid?: string;
  sourceCollection?: string;
  titleOverride?: string;
  bodyOverride?: string;
  /** Optional, privacy-safe aggregate text. Never pass source form content. */
  digestCount?: number;
  throttleKey?: string;
};

export async function resolveNotificationRecipients(
  permission: string,
  actorUid?: string,
) {
  const auth = getFirebaseAdminAuth();
  const db = getFirebaseAdminFirestore();
  const users: {
    uid: string;
    permissions: string[];
    prefs?: Record<string, boolean>;
    roleIds: string[];
    active: boolean;
    restrictedClassB: boolean;
  }[] = [];
  let pageToken: string | undefined;
  do {
    const page = await auth.listUsers(1000, pageToken);
    for (const user of page.users) {
      if (
        user.uid === actorUid ||
        user.disabled ||
        !(
          user.customClaims?.admin === true ||
          user.customClaims?.superadmin === true
        )
      )
        continue;
      const profile = await db.collection("users").doc(user.uid).get();
      const data = profile.data() ?? {};
      if (data.isActive === false) continue;
      const access = await getAdminAccess({
        uid: user.uid,
        email: user.email,
        superadmin: false,
        roleId: null,
      });
      if (
        access.permissions.includes(
          permission as import("@/lib/permissions").Permission,
        )
      )
        users.push({
          uid: user.uid,
          permissions: access.permissions,
          prefs: data.notificationPrefs,
          roleIds: access.superadmin
            ? ["super_admin"]
            : Array.isArray(data.roleIds)
              ? data.roleIds.filter(
                  (id: unknown): id is string => typeof id === "string",
                )
              : Array.isArray(user.customClaims?.roleIds)
                ? user.customClaims.roleIds.filter(
                    (id): id is string => typeof id === "string",
                  )
                : typeof user.customClaims?.roleId === "string"
                  ? [user.customClaims.roleId]
                  : [],
          active: true,
          restrictedClassB: access.restrictedClassB,
        });
    }
    pageToken = page.pageToken;
  } while (pageToken);
  return users;
}

const safeReference = (value?: string) =>
  String(value || "unavailable")
    .replace(/[^A-Za-z0-9_-]/g, "")
    .slice(0, 80) || "unavailable";

const notificationRecordScope: Partial<
  Record<
    NotificationTypeKey,
    { collection: string; permissionBase: string; lookupField?: string }
  >
> = {
  "admission.submitted": {
    collection: "admissionEnquiries",
    permissionBase: "submissions.admission",
  },
  "admission.status_changed": {
    collection: "admissionEnquiries",
    permissionBase: "submissions.admission",
  },
  "enquiry.submitted": {
    collection: "generalEnquiries",
    permissionBase: "submissions.enquiries",
  },
  "complaint.parent_submitted": {
    collection: "parentComplaints",
    permissionBase: "submissions.complaints",
  },
  "complaint.student_submitted": {
    collection: "studentComplaints",
    permissionBase: "submissions.complaints",
  },
  "complaint.assigned": {
    collection: "parentComplaints",
    permissionBase: "submissions.complaints",
  },
  "complaint.escalated": {
    collection: "parentComplaints",
    permissionBase: "submissions.complaints",
  },
  "complaint.resolved": {
    collection: "parentComplaints",
    permissionBase: "submissions.complaints",
  },
  "complaint.unattended": {
    collection: "parentComplaints",
    permissionBase: "submissions.complaints",
  },
  "privacy.requested": {
    collection: "privacyRequests",
    permissionBase: "submissions.privacy",
  },
  "privacy.status_changed": {
    collection: "privacyRequests",
    permissionBase: "submissions.privacy",
  },
  "privacy.deadline_approaching": {
    collection: "privacyRequests",
    permissionBase: "submissions.privacy",
  },
  "career.application_submitted": {
    collection: "careerApplications",
    permissionBase: "careers.applications",
  },
  "career.status_changed": {
    collection: "careerApplications",
    permissionBase: "careers.applications",
    lookupField: "applicationId",
  },
  "career.interview_scheduled": {
    collection: "careerApplications",
    permissionBase: "careers.applications",
    lookupField: "applicationId",
  },
  "booking.requested": { collection: "bookings", permissionBase: "bookings" },
  "booking.status_changed": {
    collection: "bookings",
    permissionBase: "bookings",
  },
  "booking.assigned": { collection: "bookings", permissionBase: "bookings" },
  "booking.cancelled_by_requester": {
    collection: "bookings",
    permissionBase: "bookings",
  },
  "booking.reminder": { collection: "bookings", permissionBase: "bookings" },
};
/** Best-effort notification fan-out. This function never rejects to its caller. */
export async function notify(input: NotifyInput): Promise<void> {
  try {
    const definition = NOTIFICATION_TYPES[input.type];
    const db = getFirebaseAdminFirestore();
    const key = notificationDedupeId(input.type, input.dedupeKey);
    const notificationRef = db.collection("notifications").doc(key);
    const old = await notificationRef.get();
    if (old.exists) return;
    if (input.throttleKey) {
      const throttleRef = db
        .collection("notificationThrottles")
        .doc(notificationDedupeId(input.type, input.throttleKey));
      const allowed = await db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(throttleRef);
        const count = Number(snapshot.data()?.count || 0);
        const limit = input.type === "upload.failed" ? 1 : 30;
        if (count >= limit) return false;
        transaction.set(
          throttleRef,
          {
            count: count + 1,
            expiresAt: new Date(Date.now() + 48 * 3600000),
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true },
        );
        return true;
      });
      if (!allowed) return;
    }
    const resolved = await resolveNotificationRecipients(
      definition.permission,
      input.actorUid,
    );
    const recipients = filterNotificationRecipients(
      resolved,
      definition.permission,
      input.actorUid,
    ).filter(
      (recipient) =>
        !input.recipientUid || recipient.uid === input.recipientUid,
    );
    const configuredScope = notificationRecordScope[input.type];
    const sourceDefinition = input.sourceCollection
      ? getAdminResource(input.sourceCollection)
      : null;
    const recordScope = configuredScope
      ? {
          ...configuredScope,
          collection:
            sourceDefinition?.class === "B"
              ? input.sourceCollection!
              : configuredScope.collection,
        }
      : undefined;
    if (
      recordScope &&
      recipients.some((recipient) => recipient.restrictedClassB)
    ) {
      const collectionName = getAdminCollectionName(recordScope.collection);
      if (!collectionName) return;
      let records: Record<string, unknown>[];
      if (recordScope.lookupField) {
        const snapshot = await db
          .collection(collectionName)
          .where(recordScope.lookupField, "==", input.referenceId ?? "")
          .get();
        records = snapshot.docs.map((doc) => doc.data());
      } else {
        const snapshot = await db
          .collection(collectionName)
          .doc(input.referenceId ?? "")
          .get();
        records = snapshot.exists ? [snapshot.data() ?? {}] : [];
      }
      recipients.splice(
        0,
        recipients.length,
        ...recipients.filter(
          (recipient) =>
            !recipient.restrictedClassB ||
            records.some((record) =>
              requireScopedAccess(
                {
                  uid: recipient.uid,
                  permissions: recipient.permissions,
                  restrictedClassB: true,
                },
                recordScope.permissionBase,
                record,
                "ownerUid",
                "B",
              ),
            ),
        ),
      );
    }
    const unique = new Map(
      recipients.map((recipient) => [recipient.uid, recipient]),
    );
    const setting = await db
      .collection("notificationSettings")
      .doc(input.type)
      .get();
    const settingData = setting.data() ?? {};
    if (settingData.enabled === false && !definition.mandatory) return;
    const roleRules =
      settingData.roles && typeof settingData.roles === "object"
        ? (settingData.roles as Record<string, boolean>)
        : {};
    const eligible = [...unique.values()].filter(
      (recipient) =>
        definition.mandatory ||
        (recipient.prefs?.[input.type] !== false &&
          (!Object.keys(roleRules).length ||
            recipient.roleIds?.some(
              (roleId: string) => roleRules[roleId] !== false,
            ))),
    );
    if (!eligible.length) return;
    const referenceId = safeReference(input.referenceId);
    const title =
      input.titleOverride?.trim().slice(0, 120) || definition.trigger;
    const body =
      input.bodyOverride?.trim().slice(0, 2000) ||
      (input.digestCount && input.digestCount > 1
        ? `${input.digestCount} records. Reference ${referenceId}.`
        : `Reference ${referenceId}.`);
    const createdAt = FieldValue.serverTimestamp();
    const metadata = {
      type: input.type,
      severity: definition.severity,
      title,
      body,
      href: definition.href,
      referenceId,
      mandatory: definition.mandatory,
      dedupeKey: key,
      createdAt,
    };
    await notificationRef.create(metadata);
    for (let offset = 0; offset < eligible.length; offset += 200) {
      const batch = db.batch();
      for (const recipient of eligible.slice(offset, offset + 200)) {
        batch.set(
          db
            .collection("userNotifications")
            .doc(recipient.uid)
            .collection("items")
            .doc(key),
          {
            ...metadata,
            uid: recipient.uid,
            readAt: null,
            archivedAt: null,
          },
        );
        batch.set(
          db
            .collection("userNotifications")
            .doc(recipient.uid)
            .collection("meta")
            .doc("summary"),
          {
            unreadCount: FieldValue.increment(1),
            updatedAt: createdAt,
          },
          { merge: true },
        );
      }
      await batch.commit();
    }
  } catch (error) {
    console.error("Notification delivery failed:", error);
  }
}

export async function notifyPublicForm(
  input: Omit<NotifyInput, "dedupeKey"> & { submissionId: string },
): Promise<void> {
  try {
    const hour = new Date().toISOString().slice(0, 13);
    const sourceCollectionByType: Partial<Record<NotificationTypeKey, string>> =
      {
        "admission.submitted": "admissionEnquiries",
        "enquiry.submitted": "generalEnquiries",
        "complaint.parent_submitted": "parentComplaints",
        "complaint.student_submitted": "studentComplaints",
        "career.application_submitted": "careerApplications",
        "privacy.requested": "privacyRequests",
        "booking.requested": "bookings",
      };
    const sourceCollection = sourceCollectionByType[input.type];
    await notify({
      ...input,
      sourceCollection,
      referenceId: input.submissionId,
      dedupeKey: `public:${input.type}:${input.submissionId}`,
      throttleKey: `public:${input.type}:${hour}`,
    });
  } catch (error) {
    console.error("Public form notification hook failed:", error);
  }
}

export async function notifyUploadFailure(
  referenceId: string,
  actorUid?: string,
): Promise<void> {
  try {
    const minute = new Date().toISOString().slice(0, 16);
    await notify({
      type: "upload.failed",
      referenceId,
      actorUid,
      dedupeKey: `upload-failure:${minute}`,
      throttleKey: `upload-failure:${minute}`,
    });
  } catch (error) {
    console.error("Upload failure notification hook failed:", error);
  }
}

export async function notifyCbseSyncDigest(
  noticeIds: string[],
  actorUid?: string,
): Promise<void> {
  if (!noticeIds.length) return;
  await notify({
    type: "cbse.notice_published",
    referenceId: noticeIds[0],
    actorUid,
    dedupeKey: `cbse-sync:${notificationDedupeId("cbse.notice_published", noticeIds.slice().sort().join(","))}`,
    digestCount: noticeIds.length,
  });
}
