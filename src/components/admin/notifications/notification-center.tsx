"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { NOTIFICATION_TYPES } from "@/lib/notifications/registry";

type Item = {
  id: string;
  type: string;
  title: string;
  body: string;
  href: string;
  severity: string;
  readAt: string | null;
  archivedAt: string | null;
};
export function NotificationCenter({
  mode = "list",
}: {
  mode?: "list" | "preferences" | "settings" | "broadcast";
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [state, setState] = useState("all");
  const [type, setType] = useState("");
  const [prefs, setPrefs] = useState<Record<string, boolean>>({});
  const [settings, setSettings] = useState<
    Record<string, { roles?: Record<string, boolean> }>
  >({});
  const [roles, setRoles] = useState<{ id: string; name: string }[]>([]);
  const [message, setMessage] = useState("");
  const load = useCallback(
    async (next = false) => {
      const params = new URLSearchParams({ state, limit: "20" });
      if (type) params.set("type", type);
      if (next && cursor) params.set("cursor", cursor);
      const response = await fetch(`/api/admin/notifications?${params}`);
      if (!response.ok) return;
      const data = await response.json();
      setItems((current) => (next ? [...current, ...data.items] : data.items));
      setCursor(data.nextCursor);
    },
    [state, type, cursor],
  );
  useEffect(() => {
    if (mode === "list") {
      setItems([]);
      setCursor(null);
      void load(false);
    }
  }, [mode, state, type]);
  useEffect(() => {
    if (mode === "preferences")
      void fetch("/api/admin/notifications/preferences")
        .then((r) => r.json())
        .then((d) => setPrefs(d.prefs || {}));
    if (mode === "settings")
      void fetch("/api/admin/notifications/settings")
        .then((r) => r.json())
        .then((d) => {
          setSettings(d.settings || {});
          setRoles(d.roles || []);
        });
  }, [mode]);
  const act = async (id: string, action: string) => {
    await fetch(`/api/admin/notifications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    await load(false);
  };
  if (mode === "preferences")
    return (
      <section className="space-y-3">
        {Object.entries(NOTIFICATION_TYPES).map(([key, item]) => (
          <label
            key={key}
            className="flex items-start justify-between gap-4 rounded-lg border p-3"
          >
            <span>
              <strong className="block text-sm">{item.trigger}</strong>
              <span className="text-xs text-slate-500">{key}</span>
            </span>
            <input
              type="checkbox"
              disabled={item.mandatory}
              checked={item.mandatory || prefs[key] !== false}
              onChange={(e) =>
                setPrefs((old) => ({ ...old, [key]: e.target.checked }))
              }
            />
          </label>
        ))}
        <button
          onClick={() =>
            void fetch("/api/admin/notifications/preferences", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ prefs }),
            }).then(() => setMessage("Preferences saved."))
          }
          className="rounded bg-orange-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Save preferences
        </button>
        <p>{message}</p>
      </section>
    );
  if (mode === "settings")
    return (
      <section className="overflow-x-auto">
        <p className="mb-4 text-sm text-slate-600">
          Super Admin controls eligible recipient roles. Mandatory types cannot
          be disabled.
        </p>
        <table className="w-full border text-left text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 bg-white p-2">Type</th>
              <th className="p-2">Recipient permission</th>
              {roles.map((role) => (
                <th key={role.id} className="p-2">
                  {role.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(NOTIFICATION_TYPES).map(([key, item]) => (
              <tr key={key} className="border-t">
                <td className="sticky left-0 bg-white p-2">
                  {key}
                  {item.mandatory && " · mandatory"}
                </td>
                <td className="p-2">{item.permission}</td>
                {roles.map((role) => {
                  const checked =
                    item.mandatory || settings[key]?.roles?.[role.id] !== false;
                  return (
                    <td key={role.id} className="p-2 text-center">
                      <input
                        type="checkbox"
                        disabled={item.mandatory}
                        checked={checked}
                        onChange={(e) => {
                          const enabled = e.target.checked;
                          setSettings((old) => ({
                            ...old,
                            [key]: {
                              ...old[key],
                              roles: { ...old[key]?.roles, [role.id]: enabled },
                            },
                          }));
                          void fetch("/api/admin/notifications/settings", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              type: key,
                              roleId: role.id,
                              enabled,
                            }),
                          });
                        }}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    );
  if (mode === "broadcast")
    return (
      <section className="space-y-3">
        <p className="text-sm text-slate-600">
          This sends a generic administrator announcement to active users with
          `notifications.view`.
        </p>
        <button
          onClick={() =>
            void fetch("/api/admin/notifications", { method: "POST" }).then(
              (r) =>
                setMessage(
                  r.ok ? "Announcement sent." : "Could not send announcement.",
                ),
            )
          }
          className="rounded bg-orange-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Send announcement
        </button>
        <p>{message}</p>
      </section>
    );
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <select
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="rounded border p-2"
        >
          <option value="all">All</option>
          <option value="unread">Unread</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded border p-2"
        >
          <option value="">All types</option>
          {Object.keys(NOTIFICATION_TYPES).map((key) => (
            <option key={key}>{key}</option>
          ))}
        </select>
        <button
          onClick={() =>
            void fetch("/api/admin/notifications/read-all", {
              method: "POST",
            }).then(() => load(false))
          }
          className="rounded border px-3 py-2 text-sm"
        >
          Mark all read
        </button>
        <button
          onClick={() =>
            void fetch("/api/admin/notifications/archive-all", {
              method: "POST",
            }).then(() => load(false))
          }
          className="rounded border px-3 py-2 text-sm"
        >
          Archive all
        </button>
      </div>
      <div className="divide-y rounded-xl border">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-4 p-4"
          >
            <Link
              href={item.href || "/admin/notifications"}
              className="min-w-0"
            >
              <strong className="block">{item.title}</strong>
              <span className="text-sm text-slate-600">{item.body}</span>
              <span className="mt-1 block text-xs text-slate-400">
                {item.type} · {item.severity}
              </span>
            </Link>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={() => void act(item.id, "read")}
                className="text-xs text-blue-700"
              >
                Read
              </button>
              <button
                onClick={() => void act(item.id, "archive")}
                className="text-xs text-slate-600"
              >
                Archive
              </button>
            </div>
          </div>
        ))}
        {!items.length && (
          <p className="p-5 text-sm text-slate-500">
            No notifications match these filters.
          </p>
        )}
      </div>
      {cursor && (
        <button
          onClick={() => void load(true)}
          className="rounded border px-4 py-2 text-sm"
        >
          Load more
        </button>
      )}
    </section>
  );
}
