# Notifications manual checklist

- Submit an admission form, a contact enquiry, and each complaint form; confirm one generic notification appears with a reference ID and no form data.
- Submit a privacy request; confirm the notification is mandatory and remains enabled in personal preferences and Super Admin settings.
- Change admission, complaint, and privacy statuses; verify each routes to its matching submission page.
- Assign a complaint to an active complaint reviewer; confirm only that reviewer receives the assignment notification, and try an ineligible assignee to verify rejection.
- Create/update a career application status and schedule an interview; verify generic status and interview notifications.
- Publish a career job, school notice, CBSE notice, calendar event, model paper, syllabus, and curriculum; verify each event and destination.
- Run a CBSE sync that imports/updates multiple notices; verify one digest notification, not one per notice.
- Change staff, timetable, admin role, admin user access, and site/career settings; confirm actor does not receive their own notification.
- Cause an ImageKit upload failure and repeated failed sign-ins; confirm throttled upload and mandatory failed-login notifications.
- Invoke `/api/cron/notifications` with and without `Authorization: Bearer $CRON_SECRET`; confirm unauthorized calls fail and eligible due items dedupe per day.
- Cron thresholds default to 72 hours unattended complaints, 30 days for privacy response with a 72 hour alert window, 7 days for expiring notices/jobs, and 48 hours for upcoming events. Override with `NOTIFICATION_COMPLAINT_UNATTENDED_HOURS`, `NOTIFICATION_PRIVACY_RESPONSE_DAYS`, `NOTIFICATION_PRIVACY_DEADLINE_WINDOW_HOURS`, `NOTIFICATION_EXPIRING_NOTICE_DAYS`, `NOTIFICATION_EXPIRING_JOB_DAYS`, and `NOTIFICATION_UPCOMING_EVENT_HOURS`.
- In the bell, check live unread count, latest 20 items, and open behavior. In the list, check type/state filters, pagination, mark read/all read, and archive.
- Confirm users can update only `readAt` and `archivedAt` on their own items; direct create, delete, metadata edits, cross-user reads/writes, summary writes, and settings reads/writes are denied by Firestore rules.
- Verify recipient fan-out for multi-role users, extra grants, denied permissions, inactive/disabled users, actor exclusion, and preferences.
