import type { Permission } from "@/lib/permissions";

export type NotificationSeverity = "info" | "success" | "warning" | "critical";
export type NotificationTypeKey =
  | "admission.submitted"
  | "admission.status_changed"
  | "enquiry.submitted"
  | "complaint.parent_submitted"
  | "complaint.student_submitted"
  | "complaint.assigned"
  | "work_item.assigned"
  | "complaint.escalated"
  | "complaint.resolved"
  | "complaint.unattended"
  | "privacy.requested"
  | "privacy.status_changed"
  | "privacy.deadline_approaching"
  | "career.application_submitted"
  | "career.status_changed"
  | "career.interview_scheduled"
  | "career.job_published"
  | "career.job_expiring"
  | "booking.requested"
  | "booking.status_changed"
  | "booking.assigned"
  | "booking.cancelled_by_requester"
  | "booking.reminder"
  | "cbse.notice_published"
  | "cbse.notice_updated"
  | "cbse.notice_expiring"
  | "social.post_published"
  | "school.notice_published"
  | "school.notice_expiring"
  | "calendar.event_published"
  | "calendar.event_upcoming"
  | "academic.model_paper_published"
  | "academic.syllabus_published"
  | "academic.curriculum_published"
  | "staff.changed"
  | "timetable.changed"
  | "role.changed"
  | "user.access_changed"
  | "settings.changed"
  | "upload.failed"
  | "broadcast.custom"
  | "auth.failed_logins"
  | "session.revoked_by_admin"
  | "system.error";

export type NotificationDefinition = {
  trigger: string;
  severity: NotificationSeverity;
  permission: Permission;
  href: string;
  mandatory: boolean;
};

const def = (
  trigger: string,
  severity: NotificationSeverity,
  permission: Permission,
  href: string,
  mandatory = false,
): NotificationDefinition => ({
  trigger,
  severity,
  permission,
  href,
  mandatory,
});

export const NOTIFICATION_TYPES: Record<
  NotificationTypeKey,
  NotificationDefinition
> = {
  "admission.submitted": def(
    "Admission enquiry received",
    "info",
    "submissions.admission.view",
    "/admin/submissions/online-admission",
  ),
  "admission.status_changed": def(
    "Admission status changed",
    "info",
    "submissions.admission.view",
    "/admin/submissions/online-admission",
  ),
  "enquiry.submitted": def(
    "Contact enquiry received",
    "info",
    "submissions.enquiries.view",
    "/admin/submissions/contact",
  ),
  "complaint.parent_submitted": def(
    "Parent complaint received",
    "warning",
    "submissions.complaints.view",
    "/admin/submissions/parent-complaints",
  ),
  "complaint.student_submitted": def(
    "Student complaint received",
    "warning",
    "submissions.complaints.view",
    "/admin/submissions/student-complaints",
  ),
  "complaint.assigned": def(
    "Complaint assigned",
    "info",
    "submissions.complaints.view",
    "/admin/submissions",
  ),
  "work_item.assigned": def(
    "Work item assigned",
    "info",
    "workspace.view.own",
    "/admin",
  ),
  "complaint.escalated": def(
    "Complaint escalated",
    "warning",
    "submissions.complaints.view",
    "/admin/submissions",
  ),
  "complaint.resolved": def(
    "Complaint resolved",
    "success",
    "submissions.complaints.view",
    "/admin/submissions",
  ),
  "complaint.unattended": def(
    "Complaint needs attention",
    "critical",
    "submissions.complaints.view",
    "/admin/submissions",
    true,
  ),
  "privacy.requested": def(
    "Privacy request received",
    "warning",
    "submissions.privacy.view",
    "/admin/submissions/privacy-requests",
    true,
  ),
  "privacy.status_changed": def(
    "Privacy request status changed",
    "info",
    "submissions.privacy.view",
    "/admin/submissions/privacy-requests",
    true,
  ),
  "privacy.deadline_approaching": def(
    "Privacy response deadline approaching",
    "critical",
    "submissions.privacy.view",
    "/admin/submissions/privacy-requests",
    true,
  ),
  "career.application_submitted": def(
    "Career application received",
    "info",
    "careers.applications.view",
    "/admin/careers?tab=applications",
  ),
  "career.status_changed": def(
    "Career application status changed",
    "info",
    "careers.applications.view",
    "/admin/careers?tab=applications",
  ),
  "career.interview_scheduled": def(
    "Career interview scheduled",
    "success",
    "careers.applications.view",
    "/admin/careers?tab=applications",
  ),
  "career.job_published": def(
    "Career job published",
    "info",
    "careers.view",
    "/admin/careers",
  ),
  "career.job_expiring": def(
    "Career job closing soon",
    "warning",
    "careers.view",
    "/admin/careers",
  ),
  "booking.requested": def(
    "Appointment requested",
    "info",
    "bookings.view",
    "/admin/bookings",
  ),
  "booking.status_changed": def(
    "Appointment status changed",
    "info",
    "bookings.view",
    "/admin/bookings",
  ),
  "booking.assigned": def(
    "Appointment assigned",
    "info",
    "bookings.view",
    "/admin/bookings",
  ),
  "booking.cancelled_by_requester": def(
    "Appointment cancelled by requester",
    "warning",
    "bookings.view",
    "/admin/bookings",
  ),
  "booking.reminder": def(
    "Appointment reminder",
    "info",
    "bookings.view",
    "/admin/bookings",
  ),
  "cbse.notice_published": def(
    "CBSE notice published",
    "info",
    "cbseNotices.view",
    "/admin/cbse-notices",
  ),
  "cbse.notice_updated": def(
    "CBSE notice updated",
    "info",
    "cbseNotices.view",
    "/admin/cbse-notices",
  ),
  "cbse.notice_expiring": def(
    "CBSE notice expires soon",
    "warning",
    "cbseNotices.view",
    "/admin/cbse-notices",
  ),
  "social.post_published": def(
    "Social post published",
    "info",
    "socialPosts.view",
    "/admin/social-posts",
  ),
  "school.notice_published": def(
    "School notice published",
    "info",
    "notices.view",
    "/admin/news",
  ),
  "school.notice_expiring": def(
    "School notice expires soon",
    "warning",
    "notices.view",
    "/admin/news",
  ),
  "calendar.event_published": def(
    "Calendar event published",
    "info",
    "calendar.view",
    "/admin/calendar-notices",
  ),
  "calendar.event_upcoming": def(
    "Calendar event coming up",
    "info",
    "calendar.view",
    "/admin/calendar-notices",
  ),
  "academic.model_paper_published": def(
    "Model paper published",
    "info",
    "academics.modelPapers.view",
    "/admin/academics/cbse-model-papers",
  ),
  "academic.syllabus_published": def(
    "CBSE syllabus published",
    "info",
    "academics.cbseSyllabus.view",
    "/admin/academics/syllabus",
  ),
  "academic.curriculum_published": def(
    "CBSE curriculum published",
    "info",
    "academics.cbseCurriculum.view",
    "/admin/academics/curriculum",
  ),
  "staff.changed": def(
    "Academic directory updated",
    "info",
    "staff.manage",
    "/admin/academics/teachers",
  ),
  "timetable.changed": def(
    "Timetable updated",
    "info",
    "academics.timetables.view",
    "/admin/academics/timetables/class",
  ),
  "role.changed": def(
    "Administrator role changed",
    "warning",
    "roles.view",
    "/admin/users",
    true,
  ),
  "user.access_changed": def(
    "Administrator access changed",
    "warning",
    "roles.view",
    "/admin/users",
    true,
  ),
  "settings.changed": def(
    "Recruitment settings updated",
    "info",
    "careers.manage",
    "/admin/careers",
  ),
  "upload.failed": def(
    "File upload failed",
    "warning",
    "uploads.manage",
    "/admin/notifications",
  ),
  "broadcast.custom": def(
    "Administrator announcement",
    "info",
    "notifications.view",
    "/admin/notifications",
  ),
  "auth.failed_logins": def(
    "Repeated administrator sign-in failures",
    "critical",
    "roles.view",
    "/admin/users",
    true,
  ),
  "session.revoked_by_admin": def(
    "Administrator session revoked by a super admin",
    "warning",
    "roles.view",
    "/admin/roles",
    true,
  ),
  "system.error": def(
    "Critical system operation failed",
    "critical",
    "roles.view",
    "/admin",
    true,
  ),
};

export const isMandatoryNotification = (type: NotificationTypeKey) =>
  NOTIFICATION_TYPES[type].mandatory;
