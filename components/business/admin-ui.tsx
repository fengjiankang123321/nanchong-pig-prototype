"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/** 后台轻量标签 */
export function Pill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "green" | "amber" | "red" | "blue";
}) {
  const tones = {
    neutral: "bg-slate-100 text-slate-600",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
    blue: "bg-blue-50 text-blue-700",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-sm font-semibold", tones[tone])}>
      {children}
    </span>
  );
}

/** 后台表格容器：窄屏可横向滚动 */
export function TableBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">{children}</table>
    </div>
  );
}

/** 遮罩抽屉/弹窗外壳：右侧抽屉与居中弹窗共用 */
export function Overlay({
  open,
  onClose,
  children,
  variant = "drawer",
  title,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  variant?: "drawer" | "modal";
  title: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        className={cn(
          "relative z-10 max-h-full overflow-y-auto bg-white shadow-2xl",
          variant === "drawer"
            ? "ml-auto h-full w-full max-w-md"
            : "m-auto w-full max-w-md rounded-card",
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-5 py-4">
          <h3 className="text-lg font-bold text-ink">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-page"
            aria-label="关闭"
          >
            <X className="h-5 w-5 text-muted" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/** 证照缩略图占位 */
export function CertThumb({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-page p-3">
      <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-white text-xs text-muted">
        证照缩略图
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-ink">{name}</p>
        <p className="text-xs text-muted">演示占位，不上传真实图片</p>
      </div>
    </div>
  );
}
