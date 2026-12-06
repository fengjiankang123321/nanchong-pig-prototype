"use client";

import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { useAppStore } from "@/lib/store";

/** 轻量 toast 宿主：挂在根布局，任意页面调用 showToast 即弹出 */
export function ToastHost() {
  const toast = useAppStore((s) => s.toast);
  const clearToast = useAppStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(clearToast, 2400);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div
      key={toast.id}
      role="status"
      className="fixed left-1/2 top-20 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-base font-semibold text-white shadow-xl"
    >
      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
      {toast.message}
    </div>
  );
}
