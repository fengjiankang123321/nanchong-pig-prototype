"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { TabStrip, type TabItem } from "@/components/business/tab-strip";
import { EmptyState } from "@/components/business/empty-state";
import { useAppStore } from "@/lib/store";
import type { Message } from "@/lib/types";

const CATEGORIES = ["全部", "计划申报", "撮合结果", "交割提醒", "结算通知", "价格预警", "评价归档", "订单通知"];

/** 消息类型到页面的跳转映射 */
const JUMP_MAP: Record<string, string> = {
  计划申报: "/m/sell",
  撮合结果: "/m/match",
  交割提醒: "/m/orders",
  结算通知: "/m/orders",
  价格预警: "/m/market",
  评价归档: "/m/orders",
  订单通知: "/m/orders",
};

export default function MessagesPage() {
  const router = useRouter();
  const [active, setActive] = useState("全部");
  const messages = useAppStore((s) => s.messages);
  const markRead = useAppStore((s) => s.markMessageRead);
  const markAll = useAppStore((s) => s.markAllMessagesRead);

  const shown = active === "全部" ? messages : messages.filter((m) => m.type === active);
  const unread = messages.filter((m) => !m.read).length;
  const items: TabItem[] = CATEGORIES.map((c) => ({
    key: c,
    label: c,
    count: c === "全部" ? messages.length : messages.filter((m) => m.type === c).length,
  }));

  const open = (msg: Message) => {
    markRead(msg.id);
    router.push(JUMP_MAP[msg.type] ?? "/m");
  };

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-ink">消息中心</h2>
          <p className="mt-0.5 text-sm text-muted">未读 {unread} 条 · 点击消息跳转对应页面</p>
        </div>
        {unread > 0 && (
          <button
            type="button"
            onClick={() => { markAll(); }}
            className="min-h-touch rounded-lg border border-line px-3 text-sm font-semibold text-muted"
          >
            全部已读
          </button>
        )}
      </div>

      <TabStrip items={items} active={active} onChange={setActive} />

      {shown.length === 0 ? (
        <EmptyState title="暂无消息" description="该分类下暂无消息" />
      ) : (
        <div className="space-y-3">
          {shown.map((msg) => (
            <Card key={msg.id}>
              <button type="button" onClick={() => open(msg)} className="flex w-full items-start gap-3 text-left">
                <span className="mt-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand-deep">
                  {msg.type.slice(0, 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-base font-bold text-ink">{msg.title}</span>
                    {!msg.read && <span className="h-2 w-2 shrink-0 rounded-full bg-money" />}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-muted">{msg.content}</span>
                  <span className="mt-1 block text-xs text-muted">{msg.type} · {msg.createdAt}</span>
                </span>
                <ChevronRight className="mt-2 h-5 w-5 shrink-0 text-muted" />
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
