"use client";

import { Input } from "@/components/ui/input";
import { useEffect, useRef, useState } from "react";
import {
  GoogleAuthProvider,
  linkWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type OAuthCredential,
} from "firebase/auth";
import type { FirebaseError } from "firebase/app";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import Link from "next/link";
import { Button } from "@/components/shared/ui/Button";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { OtpInput } from "@/components/admin/otp-input";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { ArrowRight, EnvelopeSimple, ShieldCheck } from "@phosphor-icons/react";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

export function AdminLoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaState, setCaptchaState] = useState<
    "loading" | "verifying" | "ready" | "error"
  >("loading");
  const [captchaKey, setCaptchaKey] = useState(0);
  const [code, setCode] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [googleError, setGoogleError] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(true);
  const [pendingGoogleCredential, setPendingGoogleCredential] =
    useState<OAuthCredential | null>(null);
  const [linkingEmail, setLinkingEmail] = useState("");
  const resendCaptcha = useRef<TurnstileInstance>(null);
  const loginCaptcha = useRef<TurnstileInstance>(null);
  const pendingPasswordError = useRef(false);
  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(
      () => setResendSeconds((value) => value - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);
  useEffect(() => {
    if (
      !siteKey ||
      (captchaState !== "loading" && captchaState !== "verifying")
    )
      return;
    const timer = window.setTimeout(() => {
      setCaptchaState("error");
      setCaptchaToken("");
      setPasswordError("");
    }, 15_000);
    return () => window.clearTimeout(timer);
  }, [captchaKey, captchaState]);
  useEffect(() => {
    void fetch("/api/auth/methods", { cache: "no-store" })
      .then(async (response) => {
        if (response.ok) {
          const data = (await response.json()) as { googleEnabled?: boolean };
          setGoogleEnabled(data.googleEnabled !== false);
        }
      })
      .catch(() => undefined);
  }, []);

  async function acceptChallenge(response: Response) {
    const result = (await response.json()) as {
      error?: string;
      challengeId?: string;
      maskedEmail?: string;
    };
    if (!response.ok || !result.challengeId)
      throw new Error(result.error || "Invalid credentials");
    setChallengeId(result.challengeId);
    setMaskedEmail(result.maskedEmail ?? "");
    setPassword("");
    setCode("");
    setResendSeconds(60);
    setPasswordError("");
    setCaptchaToken("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");
    setGoogleError("");
    pendingPasswordError.current = false;
    if (!challengeId && !captchaToken) {
      setPasswordError(
        captchaState === "error"
          ? "The security check could not load. Retry it before continuing."
          : "Complete the security check before continuing.",
      );
      return;
    }
    setPasswordBusy(true);
    try {
      if (!challengeId) {
        if (pendingGoogleCredential) {
          const auth = getFirebaseAuth();
          try {
            const existing = await signInWithEmailAndPassword(
              auth,
              linkingEmail,
              password,
            );
            await linkWithCredential(existing.user, pendingGoogleCredential);
            await signOut(auth);
            const provider = new GoogleAuthProvider();
            provider.setCustomParameters({
              prompt: "select_account",
              login_hint: linkingEmail,
            });
            const linked = await signInWithPopup(auth, provider);
            const idToken = await linked.user.getIdToken(true);
            const response = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ idToken }),
            });
            await acceptChallenge(response);
            setPendingGoogleCredential(null);
          } finally {
            await signOut(auth).catch(() => undefined);
          }
          return;
        }
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: identifier.trim(),
            password,
            captchaToken,
          }),
        });
        await acceptChallenge(response);
      } else {
        const response = await fetch("/api/auth/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ challengeId, code }),
        });
        const result = (await response.json()) as {
          error?: string;
          mustChangePassword?: boolean;
        };
        if (!response.ok)
          throw new Error(
            result.error || "Verification code is invalid or expired.",
          );
        window.location.assign(
          result.mustChangePassword ? "/admin/change-password" : "/admin",
        );
      }
    } catch {
      pendingPasswordError.current = true;
      setPasswordError("");
      setCaptchaToken("");
      setCaptchaState("loading");
      setCaptchaKey((key) => key + 1);
    } finally {
      setPasswordBusy(false);
    }
  }

  function googleSignIn() {
    setGoogleError("");
    setPasswordError("");
    setGoogleBusy(true);
    const auth = getFirebaseAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const popup = signInWithPopup(auth, provider);
    void finishGoogleSignIn(popup, auth);
  }

  async function finishGoogleSignIn(
    popup: ReturnType<typeof signInWithPopup>,
    auth: ReturnType<typeof getFirebaseAuth>,
  ) {
    try {
      const credential = await popup;
      const idToken = await credential.user.getIdToken(true);
      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      await acceptChallenge(response);
    } catch (cause) {
      const code =
        cause && typeof cause === "object" && "code" in cause
          ? String(cause.code)
          : "";
      if (code === "auth/account-exists-with-different-credential") {
        const pending = GoogleAuthProvider.credentialFromError(
          cause as FirebaseError,
        );
        const customData =
          cause && typeof cause === "object" && "customData" in cause
            ? cause.customData
            : undefined;
        const email =
          customData && typeof customData === "object" && "email" in customData
            ? String(customData.email)
            : "";
        if (pending && email) {
          setPendingGoogleCredential(pending);
          setLinkingEmail(email.trim().toLowerCase());
          setIdentifier(email.trim().toLowerCase());
          setPassword("");
          setGoogleError(
            "This Google address already belongs to a school account. Enter that account password to link Google securely.",
          );
        } else
          setGoogleError("Google sign-in could not be completed. Try again.");
      } else if (code === "auth/popup-closed-by-user")
        setGoogleError(
          "Google sign-in was closed before it finished. Try again when ready.",
        );
      else if (code === "auth/popup-blocked")
        setGoogleError(
          "Your browser blocked the Google sign-in popup. Allow popups for this site and try again.",
        );
      else
        setGoogleError(
          cause instanceof Error &&
            cause.message.startsWith("Sign-in could not be completed")
            ? cause.message
            : "Google sign-in could not be completed. Check that this is an authorised school account and try again.",
        );
    } finally {
      await signOut(auth).catch(() => undefined);
      setGoogleBusy(false);
    }
  }

  async function resend() {
    setPasswordError("");
    setGoogleError("");
    if (!siteKey || !resendCaptcha.current) {
      setPasswordError(
        "The security check is unavailable. Retry it before continuing.",
      );
      return;
    }
    setPasswordBusy(true);
    try {
      resendCaptcha.current.reset();
      resendCaptcha.current.execute();
      const captcha = await resendCaptcha.current.getResponsePromise(30_000);
      const response = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId, captchaToken: captcha }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok)
        throw new Error(result.error || "A new code could not be sent.");
      setPasswordError("A new verification code was sent.");
      setResendSeconds(60);
    } catch (cause) {
      setPasswordError(
        cause instanceof Error
          ? cause.message
          : "A new code could not be sent.",
      );
    } finally {
      resendCaptcha.current?.reset();
      setPasswordBusy(false);
    }
  }

  return (
    <div>
      <form
        noValidate
        onSubmit={submit}
        className={challengeId ? "space-y-6" : "space-y-4"}
        aria-live="polite"
      >
        {!challengeId ? (
          <>
            {pendingGoogleCredential ? (
              <p className="text-sm text-slate-600">
                Linking verified Google account <strong>{linkingEmail}</strong>{" "}
                to the existing school profile.
              </p>
            ) : (
              <FormField
                htmlFor="admin-identifier"
                label="Username or email"
                required
              >
                <Input
                  id="admin-identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter username or email"
                  required
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  className={`${inputClassName} py-3`}
                />
              </FormField>
            )}
            <FormField
              htmlFor="admin-password"
              label={
                pendingGoogleCredential
                  ? "Existing account password"
                  : "Password"
              }
              required
            >
              <div className="relative">
                <Input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={`${inputClassName} py-3 pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute inset-y-0 right-3 text-sm font-semibold text-slate-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </FormField>
            {siteKey ? (
              <>
                <Turnstile
                  key={captchaKey}
                  ref={loginCaptcha}
                  siteKey={siteKey}
                  onLoadScript={() => setCaptchaState("verifying")}
                  onWidgetLoad={() => setCaptchaState("verifying")}
                  onSuccess={(token) => {
                    setCaptchaToken(token);
                    setCaptchaState("ready");
                    setPasswordError(
                      pendingPasswordError.current ? "Invalid credentials" : "",
                    );
                    pendingPasswordError.current = false;
                  }}
                  onExpire={() => {
                    setCaptchaToken("");
                    setCaptchaState("verifying");
                    setPasswordError("");
                  }}
                  onError={() => {
                    setCaptchaToken("");
                    setCaptchaState("error");
                    setPasswordError("");
                  }}
                  onTimeout={() => {
                    setCaptchaToken("");
                    setCaptchaState("error");
                    setPasswordError("");
                  }}
                />
                {captchaState === "error" && (
                  <div className="text-sm text-red-700" role="status">
                    <p>
                      The security check is taking too long or could not load.
                      Retry it to continue with password sign-in.
                    </p>
                    <Button
                      variant="custom"
                      type="button"
                      onClick={() => {
                        setPasswordError("");
                        setCaptchaToken("");
                        setCaptchaState("loading");
                        setCaptchaKey((key) => key + 1);
                      }}
                    >
                      Retry security check
                    </Button>
                  </div>
                )}
                {captchaState === "loading" && (
                  <p className="text-xs text-slate-500" role="status">
                    Loading security check…
                  </p>
                )}
                {captchaState === "verifying" && (
                  <p className="text-xs text-slate-500" role="status">
                    Verifying security check…
                  </p>
                )}
              </>
            ) : (
              <p role="alert" className="text-sm text-red-700">
                The security check is not configured. Password sign-in is
                unavailable until it is configured.
              </p>
            )}
          </>
        ) : (
          <>
            <div className="rounded-2xl border border-blue-200 bg-blue-50/80 px-4 py-4 text-sm leading-6 text-[#10285c] sm:px-6 sm:text-base">
              <p className="m-0">
                Enter the six-digit code sent to <strong>{maskedEmail}</strong>.
              </p>
              <p className="m-0">
                It expires in 10 minutes. Never share this code.
              </p>
            </div>
            <FormField
              htmlFor="admin-otp"
              label={
                <span className="inline-flex items-center gap-3">
                  <EnvelopeSimple size={25} weight="bold" aria-hidden="true" />
                  Email verification code
                </span>
              }
              labelClassName="mb-1 block text-lg font-extrabold text-[#10285c] sm:text-2xl"
              required
            >
              <OtpInput value={code} onChange={setCode} />
            </FormField>
            <Turnstile
              ref={resendCaptcha}
              siteKey={siteKey}
              options={{
                size: "invisible",
                execution: "execute",
                appearance: "execute",
              }}
            />
            <Button
              variant="custom"
              type="button"
              disabled={passwordBusy || resendSeconds > 0}
              onClick={() => void resend()}
              className="text-base font-bold text-orange-600 underline-offset-4 hover:underline"
            >
              {resendSeconds > 0
                ? `Resend code in ${resendSeconds}s`
                : "Resend code"}
            </Button>
          </>
        )}
        {passwordError && (
          <p
            role="alert"
            aria-live="assertive"
            className="rounded-xl bg-status-danger-bg px-4 py-3 text-sm text-status-danger"
          >
            {passwordError}
          </p>
        )}
        <Button
          variant="custom"
          type="submit"
          disabled={
            passwordBusy ||
            (!challengeId && !captchaToken) ||
            (Boolean(challengeId) && code.length !== 6)
          }
          className={
            challengeId
              ? "flex min-h-[68px] w-full items-center justify-center gap-3 rounded-full border-2 border-orange-300 bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 px-5 py-4 text-lg font-extrabold text-white shadow-[0_12px_28px_-10px_rgba(234,88,12,.8)] transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 sm:min-h-20 sm:text-2xl"
              : "flex min-h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-3 font-semibold text-white disabled:opacity-60"
          }
        >
          {passwordBusy ? (
            "Please wait…"
          ) : challengeId ? (
            <>
              <ShieldCheck size={27} weight="fill" aria-hidden="true" />
              Verify and sign in
              <ArrowRight size={24} aria-hidden="true" />
            </>
          ) : pendingGoogleCredential ? (
            "Link Google and continue"
          ) : (
            "Continue"
          )}
        </Button>
        {challengeId && (
          <button
            type="button"
            className="w-full text-sm text-slate-600 underline"
            onClick={() => {
              setChallengeId("");
              setCode("");
              setPasswordError("");
            }}
          >
            Use a different username or email
          </button>
        )}
        {!challengeId && !pendingGoogleCredential && (
          <Link
            href="/admin/forgot-password"
            className="block text-center text-sm font-medium text-blue-700 underline"
          >
            Forgot password?
          </Link>
        )}
      </form>
      {!challengeId && googleEnabled && (
        <>
          <div className="my-5 flex items-center gap-3 text-sm font-medium text-slate-500">
            <span className="h-px flex-1 bg-slate-200" />
            or
            <span className="h-px flex-1 bg-slate-200" />
          </div>
          <Button
            variant="custom"
            type="button"
            onClick={googleSignIn}
            disabled={googleBusy}
            className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <GoogleMark />{" "}
            {googleBusy && (
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-slate-300 border-t-orange-600"
              />
            )}{" "}
            {googleBusy ? "Connecting to Google…" : "Continue with Google"}
          </Button>
          {googleError && (
            <p
              role="alert"
              aria-live="assertive"
              className="mt-3 rounded-xl bg-status-danger-bg px-4 py-3 text-sm text-status-danger"
            >
              {googleError}
            </p>
          )}
          <p className="mt-3 text-center text-xs leading-5 text-slate-500">
            Use your authorised school account. Google sign in requires an
            administrator-enabled account.
          </p>
        </>
      )}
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
