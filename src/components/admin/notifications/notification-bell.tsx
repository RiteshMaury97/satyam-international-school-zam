"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { getFirebaseAuth, getFirebaseFirestore } from "@/lib/firebase-client";
import { NotificationBell as SpectrumNotificationBell } from "@/components/spectrumui/notification-bell";

type Item = {
  id: string;
  title: string;
  body: string;
  href: string;
  readAt?: unknown;
};
export function NotificationBell() {
  const [items, setItems] = useState<Item[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const uid = getFirebaseAuth().currentUser?.uid;
    if (!uid) return;
    const db = getFirebaseFirestore();
    const stopItems = onSnapshot(
      query(
        collection(db, "userNotifications", uid, "items"),
        orderBy("createdAt", "desc"),
        limit(20),
      ),
      (snapshot) =>
        setItems(
          snapshot.docs.map(
            (item) => ({ id: item.id, ...item.data() }) as Item,
          ),
        ),
      () => undefined,
    );
    const stopSummary = onSnapshot(
      doc(db, "userNotifications", uid, "meta", "summary"),
      (snapshot) => setUnread(Number(snapshot.data()?.unreadCount || 0)),
      () => undefined,
    );
    return () => {
      stopItems();
      stopSummary();
    };
  }, []);
  return (
    <div className="relative">
      <SpectrumNotificationBell
        count={unread}
        onClick={() => setOpen((value) => !value)}
        className="h-10 w-10 rounded-lg border-0 bg-transparent text-slate-600 shadow-none hover:bg-slate-100 dark:border-0 dark:bg-transparent dark:text-slate-600 dark:hover:bg-slate-100"
      />
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border bg-white p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <strong className="text-sm">Notifications</strong>
            <Link
              href="/admin/notifications"
              onClick={() => setOpen(false)}
              className="text-xs text-orange-700"
            >
              View all
            </Link>
          </div>
          {items.length ? (
            items.slice(0, 5).map((item) => (
              <Link
                key={item.id}
                href={item.href || "/admin/notifications"}
                onClick={() => {
                  void fetch(`/api/admin/notifications/${item.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "read" }),
                  });
                  setOpen(false);
                }}
                className={`block border-t py-2 text-sm ${item.readAt ? "text-slate-600" : "font-semibold text-slate-900"}`}
              >
                <span>{item.title}</span>
                <span className="block text-xs text-slate-500">
                  {item.body}
                </span>
              </Link>
            ))
          ) : (
            <p className="py-4 text-center text-sm text-slate-500">
              No notifications yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
