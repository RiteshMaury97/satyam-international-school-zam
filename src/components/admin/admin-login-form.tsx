"use client";

import { useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { Turnstile } from "@marsidev/react-turnstile";
import { getFirebaseAuth } from "@/lib/firebase-client";

export function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("Complete the security check before continuing.");
      return;
    }

    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password);
      const idToken = await credential.user.getIdToken(true);
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, turnstileToken: token })
      });
      const result: { error?: string } = await response.json();

      if (!response.ok) {
        await signOut(getFirebaseAuth());
        throw new Error(result.error || "You could not be signed in.");
      }

      window.location.assign("/admin");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Sign in failed. Please try again.";
      setError(message.includes("auth/invalid-credential") ? "The email or password is incorrect." : message);
      setToken("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="admin-email" className="text-sm font-medium leading-5 mb-2 block">Email address</label>
        <input id="admin-email" type="email" autoComplete="username" required value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-[#172B4D] focus:ring-2 focus:ring-[#172B4D]/15" />
      </div>
      <div>
        <label htmlFor="admin-password" className="text-sm font-medium leading-5 mb-2 block">Password</label>
        <input id="admin-password" type="password" autoComplete="current-password" required value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-[#172B4D] focus:ring-2 focus:ring-[#172B4D]/15" />
      </div>
      <div className="overflow-hidden">
        <Turnstile siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""} onSuccess={setToken}
          onExpire={() => setToken("")} onError={() => setToken("")} />
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={loading || !token}
        className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] w-full bg-[#172B4D] text-white disabled:cursor-not-allowed disabled:opacity-50">
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
