"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useAppStore } from "@/lib/store";

/** 统一提示宿主：挂在根布局，任意页面调用 showToast 即弹出 */
export function ToastHost() {
  const toast = useAppStore((s) => s.toast);
  const clearToast = useAppStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(clearToast, 2400);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  const warning = toast.message.startsWith("请");
  const Icon = warning ? AlertCircle : CheckCircle2;

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="toast-in fixed left-1/2 top-20 z-[100] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-base font-semibold text-white shadow-xl"
    >
      <Icon className={warning ? "h-5 w-5 shrink-0 text-amber-300" : "h-5 w-5 shrink-0 text-emerald-400"} />
      <span>{toast.message}</span>
    </div>
  );
}
