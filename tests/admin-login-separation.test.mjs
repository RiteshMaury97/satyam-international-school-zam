import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const component = await readFile(
  new URL("../src/components/admin/admin-login-form.tsx", import.meta.url),
  "utf8",
);
const googleRoute = await readFile(
  new URL("../src/app/api/auth/google/route.ts", import.meta.url),
  "utf8",
);
const passwordRoute = await readFile(
  new URL("../src/app/api/auth/login/route.ts", import.meta.url),
  "utf8",
);

test("Google popup is enabled independently of captcha and password loading", () => {
  assert.match(component, /onClick=\{googleSignIn\}[\s\S]*?disabled=\{googleBusy\}/);
  assert.doesNotMatch(component, /disabled=\{[^}]*captchaToken[^}]*\}[^>]*Continue with Google/);
  const start = component.slice(
    component.indexOf("function googleSignIn()"),
    component.indexOf("async function finishGoogleSignIn"),
  );
  assert.match(start, /signInWithPopup\(auth, provider\)/);
  assert.doesNotMatch(start, /await|captchaToken/);
});

test("Continue remains captcha gated and password errors do not gate Google", () => {
  assert.match(component, /disabled=\{\s*passwordBusy\s*\|\|\s*\(\s*!challengeId\s*&&\s*!captchaToken/);
  const compact = component.replace(/\s+/g, " ");
  assert.ok(compact.includes("identifier: identifier.trim(), password, captchaToken"));
  assert.match(component, /setPasswordError\(\s*pendingPasswordError\.current \? "Invalid credentials"/);
  assert.match(component, /setGoogleError\(/);
});

test("Google API skips Turnstile while password login still verifies it", () => {
  assert.doesNotMatch(googleRoute, /verifyAdminCaptcha|captchaToken/);
  assert.match(googleRoute, /isGoogleAuthLocked\(ip, email\)/);
  assert.match(googleRoute, /recordGoogleAuthFailure\(ip, email\)/);
  assert.match(googleRoute, /metadata: \{ method: "google" \}/);
  assert.match(passwordRoute, /verifyAdminCaptcha\(body\.captchaToken, ip\)/);
});
