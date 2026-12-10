# Appointment booking operations checklist

## Before enabling public requests

- Set `NEXT_PUBLIC_SITE_URL` to the production HTTPS URL, provision Firebase Admin, Turnstile and SMTP credentials, and configure the Vercel `CRON_SECRET`.
- Deploy `firestore.rules` and `firestore.indexes.json` to the intended Firebase project.
- Run `npm run seed:booking-authorities` and review the dry-run output. To seed, run with `APPLY_BOOKING_AUTHORITIES=true`; then verify every display name, email, linked Firebase UID, topic, weekly window, duration, buffer, lead time, advance limit and blackout date in `/admin/bookings`.
- Confirm each authority's email address with the school. An authority with no email cannot accept public requests.
- Set cancellation cutoff, reminder time, office copy recipient, topics, blackout dates, retention period and visitor guidance in booking settings.
- Assign staff the minimum required permissions. A meeting host needs the `meeting_host` role and an authority linked to the same Firebase UID. Verify that a host cannot see or respond to another host's bookings.

## Public booking checks

- On mobile and desktop, follow the four-step flow, use each relationship option, and check student fields appear only when relevant.
- Verify only active, public authorities and their topics are offered. Test an inactive or hidden authority through a crafted request and confirm the server rejects it.
- Check availability in `Asia/Kolkata` across midnight UTC, minimum lead time, maximum advance days, school calendar holidays, authority blackouts and the maximum bookings per day.
- Submit with valid and invalid Turnstile tokens, a filled honeypot, invalid phone/email, missing consent, oversized content, and repeated submissions.
- Submit two simultaneous requests for one slot. Confirm only one booking is created and the other receives an unavailable response.
- Inspect Firestore: the booking stores consent and requester data, a manage-token hash (not the token), and only a one-way hashed network identifier. Confirm slot locks prevent duplicate bookings.
- Verify the requester confirmation and authority notice use the branded template and a working HTTPS manage link. Trigger an SMTP failure and confirm the booking remains and an email attempt log is written.
- Open a valid manage link, then test invalid, expired, cancellation cutoff and reschedule cutoff cases. Reschedule to available, unavailable, blackout and same-slot times.

## Admin and reminders

- Check Overview counts, search/status filtering, day grouping, details, status history, notes, reassignment, email log and CSV export with representative roles.
- Confirm unauthorized roles receive 403s on APIs and cannot reveal booking PII in the interface. Verify Principal's own-response restriction and assigned-only Meeting Host scope.
- Verify allowed status transitions, required decline/cancel reasons, lock release on cancellation/decline and lock movement on rescheduling.
- Check authority create/edit/deactivate, topic/window validation and linked-user assignment. Confirm settings and booking hosts cannot grant broader global role scopes.
- Call the reminder endpoint without the secret and with a wrong secret; both must be rejected. With the secret, check eligible upcoming appointments are notified once and retry behavior is safe after delivery failure.
- Configure a positive retention period and review the eligible count before manually starting cleanup. Confirm only old completed/cancelled bookings and their email logs are removed; pending/confirmed records remain.

## Commands

```bash
npm run typecheck
npm run lint
npm run test:bookings
npm run test:rbac
npm run test:notifications
npm run test:rules
```

The unit test for slot concurrency exercises the booking engine's claim model; the simultaneous-request check above must also be completed against Firestore Emulator or a non-production Firebase project.
