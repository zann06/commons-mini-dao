"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Info, Loader2, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type ToastVariant = "default" | "success" | "error" | "pending";

export type ToastInput = {
  title: string;
  description?: string;
  variant?: ToastVariant;
  hash?: string;
  duration?: number;
};

type ToastItem = ToastInput & { id: string };

type ToastContextValue = {
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const icons = {
  default: Info,
  success: CheckCircle2,
  error: AlertCircle,
  pending: Loader2,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const { t } = useI18n();

  const dismiss = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((input: ToastInput) => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;
    setItems((current) => [...current.slice(-3), { ...input, id }]);
    return id;
  }, []);

  useEffect(() => {
    const timers = items
      .filter((item) => item.variant !== "pending")
      .map((item) => window.setTimeout(() => dismiss(item.id), item.duration ?? 6500));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [items, dismiss]);

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
        aria-live="polite"
        aria-atomic="false"
        data-testid="toast-region"
      >
        {items.map((item) => {
          const variant = item.variant ?? "default";
          const Icon = icons[variant];
          return (
            <div
              key={item.id}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-sm border-[1.5px] border-ink bg-surface p-3.5 shadow-[6px_6px_0_0_rgba(38,38,34,0.14)]",
                variant === "success" && "border-success",
                variant === "error" && "border-danger",
                variant === "pending" && "border-primary",
              )}
              role={variant === "error" ? "alert" : "status"}
            >
              <Icon
                className={cn(
                  "mt-0.5 h-4 w-4 shrink-0",
                  variant === "success" && "text-success",
                  variant === "error" && "text-danger",
                  variant === "pending" && "animate-spin text-primary",
                  variant === "default" && "text-text-secondary",
                )}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">{item.title}</p>
                {item.description ? (
                  <p className="mt-0.5 break-words text-xs leading-relaxed text-text-secondary">
                    {item.description}
                  </p>
                ) : null}
                {item.hash ? (
                  <p className="mt-1 break-all font-mono text-[11px] text-text-secondary/80">
                    {item.hash}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="rounded-sm p-1 text-text-secondary transition-colors hover:bg-elevated hover:text-ink focus-visible:outline-none"
                aria-label={t("common.dismiss")}
              >
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
