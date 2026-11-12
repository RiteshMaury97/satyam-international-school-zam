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
import { Bell } from "@phosphor-icons/react";
import { getFirebaseAuth, getFirebaseFirestore } from "@/lib/firebase-client";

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
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications, ${unread} unread`}
        className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
      >
        <Bell size={21} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-orange-600 px-1 text-center text-[10px] font-bold text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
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
