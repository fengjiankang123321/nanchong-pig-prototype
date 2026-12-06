"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { TabStrip, type TabItem } from "@/components/business/tab-strip";
import { StatusTag } from "@/components/business/status-tag";
import { EmptyState } from "@/components/business/empty-state";
import { MoneyText } from "@/components/business/money-text";
import { useAppStore } from "@/lib/store";
import { orderStatusLabel, type OrderStatus } from "@/lib/tokens";
import type { Order } from "@/lib/types";

const STATUS_KEYS: OrderStatus[] = ["pending", "to_deliver", "delivering", "to_settle", "completed", "cancelled", "abnormal"];
const FILTERS: { key: string; label: string; match: (o: Order) => boolean }[] = [
  { key: "all", label: "全部", match: () => true },
  ...STATUS_KEYS.map((s) => ({ key: s, label: orderStatusLabel[s], match: (o: Order) => o.status === s })),
];

export default function OrdersPage() {
  const [active, setActive] = useState("all");
  const roleId = useAppStore((s) => s.currentRoleId);
  const orders = useAppStore((s) => s.orders);
  const mine = orders.filter((o) => o.sellerId === roleId || o.buyerId === roleId);
  const filter = FILTERS.find((f) => f.key === active) ?? FILTERS[0];
  const shown = mine.filter(filter.match);
  const items: TabItem[] = FILTERS.map((f) => ({
    key: f.key, label: f.label, count: mine.filter(f.match).length,
  }));

  return (
    <div className="space-y-4 p-4">
      <div>
        <h2 className="text-xl font-bold text-ink">我的订单</h2>
        <p className="mt-0.5 text-sm text-muted">七种状态全程可视</p>
      </div>

      <TabStrip items={items} active={active} onChange={setActive} />

      {shown.length === 0 ? (
        <EmptyState title="该状态下暂无订单" description="切换上方标签查看其他状态" />
      ) : (
        <div className="space-y-3">
          {shown.map((order) => (
            <Link key={order.id} href={`/m/orders/${order.id}`}>
              <Card>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-ink">{order.breed} 交易</span>
                      <StatusTag status={order.status} />
                    </div>
                    <p className="mt-1 text-sm text-muted">{order.code}</p>
                  </div>
                  <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted" />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0 text-muted">
                    <p className="truncate">{order.sellerName} → {order.buyerName}</p>
                    <p className="mt-0.5">{order.quantity} 头 · {order.location}</p>
                  </div>
                  <MoneyText value={order.amountYuan} size="default" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
