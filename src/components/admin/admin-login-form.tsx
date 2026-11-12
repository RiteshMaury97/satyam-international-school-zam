"use client";

import { Button } from "@/components/shared/ui/Button";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";

import { useState } from "react";
import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type UserCredential,
} from "firebase/auth";
import {
  ArrowRight,
  EnvelopeSimple,
  Eye,
  EyeSlash,
  LockKey,
} from "@phosphor-icons/react/dist/ssr";
import { Turnstile } from "@marsidev/react-turnstile";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { adminLoginSchema } from "@/lib/validation/fields";
import { zodFieldErrors } from "@/lib/validation/api-errors";

function getSignInErrorMessage(cause: unknown, fallback: string) {
  if (cause instanceof Error && "code" in cause) {
    const code = String(cause.code);
    if (code === "auth/too-many-requests") {
      return "Sign in is temporarily locked after repeated attempts. Wait a few minutes, then try again.";
    }
    if (code === "auth/invalid-credential") {
      return "The email or password is incorrect.";
    }
    if (code === "auth/internal-error") {
      return "Firebase Authentication could not complete sign in. Check that the Firebase web API key is current and that this sign-in method is enabled, then try again.";
    }
    if (code === "auth/unauthorized-domain") {
      return "This website domain is not authorized for Firebase Authentication. Add it to the Firebase project's authorized domains.";
    }
    if (code === "auth/operation-not-allowed") {
      return "This sign-in method is not enabled in Firebase Authentication.";
    }
    if (code === "auth/popup-closed-by-user") {
      return "Google sign in was cancelled.";
    }
  }
  return cause instanceof Error ? cause.message : fallback;
}

export function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function finishSignIn(credential: UserCredential) {
    const idToken = await credential.user.getIdToken(true);
    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, turnstileToken: token }),
    });
    const result: { error?: string } = await response.json();

    if (!response.ok) {
      await signOut(getFirebaseAuth());
      if (response.status === 429)
        throw new Error(
          "Too many sign-in attempts. Wait 15 minutes before trying again.",
        );
      throw new Error(result.error || "You could not be signed in.");
    }

    window.location.assign("/admin");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsed = adminLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors = zodFieldErrors(parsed.error);
      setFieldErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      if (first) document.getElementById(`admin-${first}`)?.focus();
      return;
    }
    setFieldErrors({});
    if (!token) {
      setError("Complete the security check before continuing.");
      return;
    }

    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(
        getFirebaseAuth(),
        parsed.data.email,
        parsed.data.password,
      );
      await finishSignIn(credential);
    } catch (cause) {
      void fetch("/api/admin/auth-failure", { method: "POST", keepalive: true }).catch(() => undefined);
      if (
        (cause instanceof Error &&
          cause.message.startsWith("Too many sign-in attempts")) ||
        (cause &&
          typeof cause === "object" &&
          "code" in cause &&
          cause.code === "auth/too-many-requests")
      ) {
        window.location.assign("/429");
        return;
      }
      setError(
        getSignInErrorMessage(cause, "Sign in failed. Please try again."),
      );
      setToken("");
    } finally {
      setLoading(false);
    }
  }

  async function signInWithGoogle() {
    setError("");
    if (!token) {
      setError("Complete the security check before continuing.");
      return;
    }

    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const credential = await signInWithPopup(getFirebaseAuth(), provider);
      await finishSignIn(credential);
    } catch (cause) {
      void fetch("/api/admin/auth-failure", { method: "POST", keepalive: true }).catch(() => undefined);
      setError(
        getSignInErrorMessage(
          cause,
          "Google sign in failed. Please try again.",
        ),
      );
      setToken("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form noValidate onSubmit={submit} className="space-y-4">
        <div>
          <FormField
            htmlFor="admin-email"
            label="Email address"
            required
            error={fieldErrors.email}
            labelClassName="mb-1.5 block text-sm font-semibold text-text-primary"
          >
            <div className="relative">
              <EnvelopeSimple
                size={19}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                placeholder="Enter your official email"
                required
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email ? "admin-email-error" : undefined
                }
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={`${inputClassName} py-3 pl-11 pr-4 text-sm`}
              />
            </div>
          </FormField>
        </div>
        <div>
          <FormField
            htmlFor="admin-password"
            label="Password"
            required
            error={fieldErrors.password}
            labelClassName="mb-1.5 block text-sm font-semibold text-text-primary"
          >
            <div className="relative">
              <LockKey
                size={19}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password ? "admin-password-error" : undefined
                }
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`${inputClassName} py-3 pl-11 pr-12 text-sm`}
              />
              <Button
                variant="custom"
                type="button"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                {showPassword ? (
                  <EyeSlash size={19} aria-hidden="true" />
                ) : (
                  <Eye size={19} aria-hidden="true" />
                )}
              </Button>
            </div>
          </FormField>
        </div>

        <Turnstile
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""}
          onSuccess={setToken}
          onExpire={() => setToken("")}
          onError={() => setToken("")}
        />
        <FormErrorSummary
          errors={Object.entries(fieldErrors).map(([name, message]) => ({
            id: `admin-${name}`,
            label: name === "email" ? "Email address" : "Password",
            message,
          }))}
        />
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-status-danger-bg px-4 py-3 text-sm text-status-danger"
          >
            {error}
          </p>
        )}
        <Button
          variant="custom"
          type="submit"
          disabled={loading || !token}
          className="flex w-full min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-3 font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-600 hover:to-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            "Signing in…"
          ) : (
            <>
              Sign In <ArrowRight size={20} weight="bold" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-sm font-medium text-slate-500">
        <span className="h-px flex-1 bg-slate-200" />
        or
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <Button
        variant="custom"
        type="button"
        onClick={signInWithGoogle}
        disabled={loading || !token}
        className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <GoogleMark /> Continue with Google
      </Button>
      <p className="mt-3 text-center text-xs leading-5 text-slate-500">
        Use your authorised school account. Google sign in requires an
        administrator-enabled account.
      </p>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5 shrink-0">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.91 46.98 31.85 46.98 24.55Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.2A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.15 1.45-4.9 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}
