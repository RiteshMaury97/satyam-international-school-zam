import assert from "node:assert/strict";
import test from "node:test";
import { resolveEffectivePermissions } from "../permissions.ts";
import {
  isMandatoryNotification,
  NOTIFICATION_TYPES,
  type NotificationTypeKey,
} from "./registry.ts";
import { filterNotificationRecipients, notificationDedupeId } from "./logic.ts";

test("recipient resolution supports multi-role grants, extras, denied permissions, inactive users, and actor exclusion", () => {
  const candidates = [
    {
      uid: "multi",
      active: true,
      permissions: resolveEffectivePermissions(
        [["submissions.admission.view"], ["submissions.complaints.view"]],
        [],
        [],
      ),
    },
    {
      uid: "extra",
      active: true,
      permissions: resolveEffectivePermissions(
        [],
        ["submissions.admission.view"],
        [],
      ),
    },
    {
      uid: "denied",
      active: true,
      permissions: resolveEffectivePermissions(
        [["submissions.admission.view"]],
        [],
        ["submissions.admission.view"],
      ),
    },
    {
      uid: "inactive",
      active: false,
      permissions: ["submissions.admission.view"],
    },
    { uid: "actor", active: true, permissions: ["submissions.admission.view"] },
  ];
  assert.deepEqual(
    filterNotificationRecipients(
      candidates,
      "submissions.admission.view",
      "actor",
    )
      .map((user) => user.uid)
      .sort(),
    ["extra", "multi"],
  );
});

test("dedupe IDs are stable and distinct by type or key", () => {
  const first = notificationDedupeId("admission.submitted", "admission:123");
  assert.equal(
    first,
    notificationDedupeId("admission.submitted", "admission:123"),
  );
  assert.notEqual(
    first,
    notificationDedupeId("admission.submitted", "admission:124"),
  );
  assert.notEqual(
    first,
    notificationDedupeId("enquiry.submitted", "admission:123"),
  );
});

test("only the approved types are mandatory", () => {
  const mandatory = Object.entries(NOTIFICATION_TYPES)
    .filter(([key]) => isMandatoryNotification(key as NotificationTypeKey))
    .map(([key]) => key)
    .sort();
  assert.deepEqual(mandatory, [
    "auth.failed_logins",
    "complaint.unattended",
    "privacy.deadline_approaching",
    "privacy.requested",
    "privacy.status_changed",
    "role.changed",
    "session.revoked_by_admin",
    "system.error",
    "user.access_changed",
  ]);
});

test("booking notifications are gated by booking view access and link to the booking module", () => {
  for (const type of [
    "booking.requested",
    "booking.status_changed",
    "booking.assigned",
    "booking.cancelled_by_requester",
    "booking.reminder",
  ] as const) {
    assert.equal(NOTIFICATION_TYPES[type].permission, "bookings.view");
    assert.equal(NOTIFICATION_TYPES[type].href, "/admin/bookings");
    assert.equal(isMandatoryNotification(type), false);
  }
});
