"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { X } from "@phosphor-icons/react";
import { Button } from "@/components/shared/ui/Button";

type ToastMessage = {
  id: number;
  message: string;
  tone: "success" | "error" | "info";
};
type ToastContextValue = {
  toast: (message: string, tone?: ToastMessage["tone"]) => void;
};
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ToastMessage[]>([]);
  const toast = useCallback(
    (message: string, tone: ToastMessage["tone"] = "success") => {
      const id = Date.now() + Math.random();
      setMessages((current) => [...current, { id, message, tone }]);
      window.setTimeout(
        () =>
          setMessages((current) => current.filter((item) => item.id !== id)),
        5000,
      );
    },
    [],
  );
  const value = useMemo(() => ({ toast }), [toast]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[110] grid w-[min(24rem,calc(100vw-2rem))] gap-2"
      >
        {messages.map((item) => (
          <div
            key={item.id}
            role={item.tone === "error" ? "alert" : "status"}
            className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-sm shadow-lg ${item.tone === "error" ? "border-red-200 bg-red-50 text-red-900" : item.tone === "success" ? "border-green-200 bg-green-50 text-green-900" : "border-blue-200 bg-white text-slate-900"}`}
          >
            <span>{item.message}</span>
            <Button
              type="button"
              variant="ghost"
              iconOnly
              aria-label="Dismiss notification"
              className="-mt-1 -mr-1 h-7 min-h-7 w-7 p-1"
              onClick={() =>
                setMessages((current) =>
                  current.filter((message) => message.id !== item.id),
                )
              }
            >
              <X size={16} />
            </Button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast must be used inside ToastProvider.");
  return value;
}
