import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

/** 空状态：统一图标占位位，避免各页面各画一套 */
export function EmptyState({
  title = "暂无数据",
  description,
  icon: Icon = Inbox,
}: {
  title?: string;
  description?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-white px-4 py-10 text-center">
      <span className="relative mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-page">
        <span className="absolute inset-1 rounded-full border border-dashed border-line" />
        <Icon className="relative h-7 w-7 text-muted" aria-hidden="true" />
      </span>
      <p className="text-base font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 text-base text-muted">{description}</p>}
    </div>
  );
}
