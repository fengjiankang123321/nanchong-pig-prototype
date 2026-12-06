"use client";

import { cn } from "@/lib/utils";

export interface TabItem {
  key: string;
  label: string;
  count?: number;
}

/** 状态分组 Tab：横向可滚动，容量自适应，选中态高亮 */
export function TabStrip({
  items,
  active,
  onChange,
}: {
  items: TabItem[];
  active: string;
  onChange: (key: string) => void;
}) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      {items.map((item) => {
        const on = item.key === active;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            className={cn(
              "flex min-h-touch shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors",
              on ? "bg-brand text-white" : "border border-line bg-white text-muted hover:bg-page",
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span className={cn("rounded-full px-1.5 text-xs", on ? "bg-white/20" : "bg-page")}>{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
