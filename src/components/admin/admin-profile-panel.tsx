"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, FloppyDisk, UserCircle } from "@phosphor-icons/react";
import { api } from "./console/shared";

type Profile = {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: string;
  superadmin: boolean;
};

export function AdminProfilePanel() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api<Profile>("/api/admin/profile");
      setProfile(result);
      setDisplayName(result.displayName);
      setPhotoURL(result.photoURL);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Profile could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await api("/api/admin/profile", {
        method: "PATCH",
        body: JSON.stringify({ displayName, photoURL }),
      });
      setNotice("Your profile was updated.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Profile could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-orange-700"
      >
        <ArrowLeft size={17} />
        Back to admin panel
      </Link>
      <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-[#142456] to-[#29396f] px-6 py-8 text-white sm:px-8">
          <div className="flex items-center gap-4">
            {profile?.photoURL ? (
              <Image
                src={profile.photoURL}
                alt="Profile"
                width={72}
                height={72}
                unoptimized
                className="size-[72px] rounded-full border-2 border-white/70 object-cover"
              />
            ) : (
              <span className="grid size-[72px] place-items-center rounded-full bg-orange-500 text-white">
                <UserCircle size={48} weight="fill" />
              </span>
            )}
            <div>
              <p className="m-0 text-xs font-bold uppercase tracking-[.16em] text-orange-200">
                Administrator profile
              </p>
              <h1 className="mb-0 mt-1 text-2xl font-extrabold">
                {profile?.displayName || "Your profile"}
              </h1>
              <p className="mb-0 mt-1 text-sm text-white/75">
                {profile?.role || "Administrator"}
              </p>
            </div>
          </div>
        </div>
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading your profile…</p>
        ) : (
          <form onSubmit={save} className="space-y-5 p-6 sm:p-8">
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                {error}
              </p>
            )}
            {notice && (
              <p
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800"
              >
                {notice}
              </p>
            )}
            <label className="block text-sm font-semibold text-slate-800">
              Display name
              <input
                required
                minLength={2}
                maxLength={80}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
              />
            </label>
            <label className="block text-sm font-semibold text-slate-800">
              Email address
              <input
                readOnly
                value={profile?.email ?? ""}
                className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
              />
            </label>
            <label className="block text-sm font-semibold text-slate-800">
              Profile photo URL{" "}
              <span className="font-normal text-slate-500">
                (optional, HTTPS)
              </span>
              <input
                type="url"
                value={photoURL}
                onChange={(event) => setPhotoURL(event.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <p className="m-0 text-xs text-slate-500">
                UID: <code>{profile?.uid}</code>
                {profile?.superadmin ? " · Superadmin" : ""}
              </p>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white transition hover:bg-orange-700 disabled:opacity-60"
              >
                <FloppyDisk size={18} />
                {saving ? "Saving…" : "Save profile"}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
