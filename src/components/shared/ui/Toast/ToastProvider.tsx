"use client";

import {
  CircleCheck as CheckCircle,
  Info,
  CircleAlert as WarningCircle,
  X,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/shared/ui/Button";
import { getErrorMessage } from "@/lib/format/error-message";

export type ToastVariant = "error" | "warning" | "success" | "info";
export type ToastInput = {
  title: string;
  description: string;
  variant?: ToastVariant;
  duration?: number;
  action?: { label: string; onClick: () => void };
};
type ToastMessage = ToastInput & { id: number };
type ToastContextValue = {
  toast: (input: string | ToastInput, variant?: ToastVariant) => number;
  dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);
const MAX_TOASTS = 4;
const DEFAULT_DURATION = 5000;
const SUCCESS_DURATION = 4000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ToastMessage[]>([]);
  const timers = useRef(new Map<number, number>());
  const remaining = useRef(new Map<number, number>());
  const startedAt = useRef(new Map<number, number>());

  useEffect(
    () => () => {
      for (const timer of timers.current.values()) window.clearTimeout(timer);
      timers.current.clear();
    },
    [],
  );

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer !== undefined) window.clearTimeout(timer);
    timers.current.delete(id);
    remaining.current.delete(id);
    startedAt.current.delete(id);
    setMessages((current) => current.filter((item) => item.id !== id));
  }, []);

  const startTimer = useCallback((id: number, duration: number) => {
    remaining.current.set(id, duration);
    startedAt.current.set(id, Date.now());
    timers.current.set(
      id,
      window.setTimeout(() => {
        timers.current.delete(id);
        setMessages((current) => current.filter((item) => item.id !== id));
      }, duration),
    );
  }, []);

  const pauseTimer = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer === undefined) return;
    window.clearTimeout(timer);
    timers.current.delete(id);
    const elapsed = Date.now() - (startedAt.current.get(id) ?? Date.now());
    remaining.current.set(
      id,
      Math.max(1000, (remaining.current.get(id) ?? 0) - elapsed),
    );
  }, []);

  const toast = useCallback(
    (input: string | ToastInput, variant: ToastVariant = "success") => {
      const message: ToastInput =
        typeof input === "string"
          ? variant === "error"
            ? { ...getErrorMessage(input), variant }
            : {
                title:
                  variant === "success"
                    ? "Success"
                    : variant === "warning"
                      ? "Please check"
                      : "Information",
                description: input,
                variant,
              }
          : input;
      const id = Date.now() + Math.random();
      const duration =
        message.duration ??
        (message.variant === "error"
          ? 0
          : message.variant === "success"
            ? SUCCESS_DURATION
            : DEFAULT_DURATION);
      setMessages((current) => {
        const next = [...current, { ...message, id, duration }];
        const removed = next.slice(0, Math.max(0, next.length - MAX_TOASTS));
        for (const item of removed) {
          const timer = timers.current.get(item.id);
          if (timer !== undefined) window.clearTimeout(timer);
          timers.current.delete(item.id);
          remaining.current.delete(item.id);
          startedAt.current.delete(item.id);
        }
        return next.slice(-MAX_TOASTS);
      });
      if (duration > 0) startTimer(id, duration);
      return id;
    },
    [startTimer],
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-3 bottom-4 z-[120] mx-auto grid max-h-[min(70vh,38rem)] w-[min(28rem,calc(100vw-1.5rem))] content-end gap-3 overflow-y-auto sm:inset-x-auto sm:bottom-5 sm:right-5 sm:mx-0"
        aria-live="polite"
        aria-relevant="additions text"
      >
        {messages.map((item) => {
          const styles: Record<ToastVariant, string> = {
            error:
              "border-red-200 bg-red-50/95 text-slate-900 dark:border-red-900 dark:bg-red-950/95 dark:text-red-50",
            warning:
              "border-orange-300 bg-orange-50/95 text-slate-900 dark:border-orange-900 dark:bg-orange-950/95 dark:text-orange-50",
            success:
              "border-emerald-200 bg-emerald-50/95 text-slate-900 dark:border-emerald-900 dark:bg-emerald-950/95 dark:text-emerald-50",
            info: "border-orange-200 bg-orange-50/95 text-slate-900 dark:border-orange-900 dark:bg-orange-950/95 dark:text-orange-50",
          };
          const Icon =
            item.variant === "error" || item.variant === "warning"
              ? WarningCircle
              : item.variant === "success"
                ? CheckCircle
                : Info;
          const iconStyles: Record<ToastVariant, string> = {
            error: "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-200",
            warning:
              "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200",
            success:
              "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200",
            info: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200",
          };
          return (
            <div
              key={item.id}
              role={item.variant === "error" ? "alert" : "status"}
              className={`toast-enter pointer-events-auto flex items-start gap-3 rounded-2xl border border-l-4 p-4 shadow-[0_14px_36px_-16px_rgba(15,23,42,.38)] backdrop-blur-sm ${styles[item.variant ?? "info"]} ${item.variant === "error" ? "border-l-red-500" : item.variant === "warning" || item.variant === "info" ? "border-l-orange-500" : "border-l-emerald-500"}`}
              onMouseEnter={() => pauseTimer(item.id)}
              onMouseLeave={() =>
                startTimer(
                  item.id,
                  remaining.current.get(item.id) ?? DEFAULT_DURATION,
                )
              }
              onKeyDown={(event) => {
                if (event.key === "Escape") dismiss(item.id);
              }}
              tabIndex={0}
            >
              <span
                className={`mt-0.5 grid size-10 shrink-0 place-items-center rounded-full ${iconStyles[item.variant ?? "info"]}`}
              >
                <Icon size={21} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="m-0 pr-1 text-[15px] font-bold leading-5 tracking-[-0.01em]">
                  {item.title}
                </p>
                <p className="mb-0 mt-1.5 text-sm leading-5 text-slate-700 dark:text-slate-200">
                  {item.description}
                </p>
                {item.action && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={item.action.onClick}
                    className="mt-2 min-h-8 px-2 text-xs font-bold underline"
                  >
                    {item.action.label}
                  </Button>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                iconOnly
                aria-label="Dismiss notification"
                className="-mr-2 -mt-2 size-9 min-h-9 shrink-0 rounded-full p-1 text-slate-500 hover:bg-black/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                onClick={() => dismiss(item.id)}
              >
                <X size={17} aria-hidden="true" />
              </Button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast must be used inside ToastProvider.");
  return value;
}

export function ToastOnMessage({
  message,
  variant = "error",
  title,
  description,
  actionLabel,
  onAction,
}: {
  message?: string | null;
  variant?: ToastVariant;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { toast, dismiss } = useToast();
  const actionRef = useRef(onAction);
  actionRef.current = onAction;
  useEffect(() => {
    if (!message?.trim()) return;
    const friendly = getErrorMessage(message);
    const id = toast({
      title: title ?? friendly.title,
      description: description ?? friendly.description,
      variant,
      action: actionLabel
        ? { label: actionLabel, onClick: () => actionRef.current?.() }
        : undefined,
    });
    return () => dismiss(id);
    // onAction stays in a ref so callers can pass inline callbacks safely.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message, variant, title, description, actionLabel, toast, dismiss]);
  return null;
}
