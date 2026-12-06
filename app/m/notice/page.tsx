"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { TabStrip, type TabItem } from "@/components/business/tab-strip";
import { EmptyState } from "@/components/business/empty-state";
import { useAppStore } from "@/lib/store";

export default function NoticePage() {
  const notices = useAppStore((s) => s.notices);
  const [active, setActive] = useState("全部");
  const tags = ["全部", ...Array.from(new Set(notices.map((n) => n.tag)))];
  const shown = active === "全部" ? notices : notices.filter((n) => n.tag === active);
  const items: TabItem[] = tags.map((tag) => ({
    key: tag,
    label: tag,
    count: tag === "全部" ? notices.length : notices.filter((n) => n.tag === tag).length,
  }));

  return (
    <div className="space-y-4 p-4">
      <div>
        <h2 className="text-xl font-bold text-ink">平台公告</h2>
        <p className="mt-0.5 text-sm text-muted">规则、价格与平台通知，按分类查看</p>
      </div>

      <TabStrip items={items} active={active} onChange={setActive} />

      {shown.length === 0 ? (
        <EmptyState title="暂无公告" description="该分类下暂无公告" />
      ) : (
        <div className="space-y-3">
          {shown.map((notice) => (
            <Card key={notice.id}>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand-deep">{notice.tag}</span>
                <span className="text-xs text-muted">{notice.date}</span>
              </div>
              <p className="mt-2 text-base font-bold leading-6 text-ink">{notice.title}</p>
              <p className="mt-2 text-sm leading-7 text-muted">{notice.content}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
