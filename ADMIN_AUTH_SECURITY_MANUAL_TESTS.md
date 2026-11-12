# Administrator authentication and security checks

## Deployment setup

1. Set `FIREBASE_WEB_API_KEY` to the project Web API key (server environment only), `OTP_PEPPER` to a random value of at least 32 bytes, configure the existing SMTP variables, and set both Turnstile keys (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` and server-only `TURNSTILE_SECRET_KEY`). Set a strong `CRON_SECRET` for the cleanup route.
2. Deploy `firestore.rules` and `firestore.indexes.json`.
3. In Firebase Console, select **Authentication → Settings → User actions**, then disable end-user account creation (and deletion). Identity Platform calls this `disabledUserSignup`; it rejects account creation through the public Web API. Confirm with an unauthenticated `accounts:signUp` request using the project Web API key: it must fail with `auth/admin-restricted-operation`. See [Identity Platform user actions](https://docs.cloud.google.com/identity-platform/docs/concepts-manage-users).
   Enable the Google provider in Firebase Authentication. With one-account-per-email enabled, the login page handles Firebase's different-credential response by requiring the existing account password, linking Google to that Firebase UID, then signing in through Google again before server OTP. Provision Google-only staff as admin accounts first; public Google sign-up remains disabled.
4. Run `npm run migrate:admin-usernames` once to assign usernames and normalized `userEmails/{email}` mappings to existing admin accounts. Existing accounts are marked `mustChangePassword` and need an active profile to sign in.
5. Run `npm run create:super-admin` for first-time provisioning. It prompts for username/email and sends a password setup invitation through SMTP.
6. Set a scheduled POST to `/api/cron/cleanup-security` with `Authorization: Bearer <CRON_SECRET>`.

## Manual verification

- [ ] A super admin creates a user with a username, email, name and roles; invitation is delivered with a single-use password setup link.
- [ ] Duplicate usernames are rejected, including two concurrent account creation attempts.
- [ ] A 12+ character password can be set; short and common passwords are rejected.
- [ ] Username/password login returns only a challenge ID and masked email; browser network tools never show Firebase ID/refresh tokens.
- [ ] Sign in with the same account by username and by email with mixed case; both reach the same OTP and share the account rate limit.
- [ ] Unknown identifier, wrong password, inactive account, locked account, missing captcha and invalid captcha all return the same generic login response.
- [ ] Google sign-in for an existing Google-enabled account requires OTP; before OTP, no admin route or API is usable and the client Firebase Auth state is signed out.
- [ ] Google sign-in for an unknown account is rejected and its newly-created unprofiled Firebase Auth user is deleted. Inactive and locked profiles are rejected.
- [ ] Google/password duplicate-email popup asks for the existing account password, links the Google provider to that Firebase account, and keeps one admin profile.
- [ ] A revoked Google-originated session stops working; super admin can toggle Google sign-in in Security Settings.
- [ ] Turnstile is required for login, forgot password, and OTP resend; the token cannot be replayed after a failed attempt.
- [ ] Correct OTP signs in; wrong OTP is generic, five failures invalidate the challenge and lock the account; expired OTP is rejected.
- [ ] OTP resend is blocked during its 60 second cooldown and after three resends.
- [ ] Unknown username, wrong password, inactive account, locked account and non-admin profile all return the same generic login response.
- [ ] Direct protected-page/API requests without a session, with an unverified challenge, with a revoked session, or after account deactivation are rejected.
- [ ] Idle expiry (default 30 minutes), absolute expiry (default 12 hours) and the three-session cap behave as configured.
- [ ] A user can list/revoke their own sessions and sign out everywhere; role changes/deactivation revoke sessions.
- [ ] Super admin can unlock an account and send a password setup/reset link.
- [ ] Only super admin can open `/admin/system-activity` or call `/api/admin/activity`; export is logged and rejected for others.
- [ ] Activity rows contain no passwords, OTPs, tokens, email addresses or secret values.
- [ ] Firestore client reads/writes to `usernames`, `authChallenges`, `adminSessions`, `activityLogs`, and `adminSecuritySettings` are denied.
- [ ] Firestore client reads/writes to `userEmails` are denied; duplicate email creation and verified email edits are rejected.
- [ ] Firebase public signup is disabled and an API signup attempt returns `auth/admin-restricted-operation`.

## Current auth design notes

The password is verified against Firebase Authentication from the server. The resulting token is not returned to the browser or persisted in the OTP challenge. After OTP verification, the server mints and exchanges a Firebase custom token, immediately creates the session cookie, and stores the MFA-marked session record.

The existing Next config already sets CSP `frame-ancestors`, HSTS, `X-Frame-Options`, `X-Content-Type-Options` and `Referrer-Policy`; those headers were retained. App-level sign-up routes/calls were not present in the audit. Public Firebase account creation must still be disabled in Firebase/Identity Platform settings because this repository cannot change a cloud project setting.
