"use client";

import { Card, SectionTitle } from "@/components/ui/card";
import { MOCK_DATA, useCurrentRole } from "@/lib/store";
import { roleLabel } from "@/lib/tokens";
import { StatusTag } from "@/components/business/status-tag";
import { MoneyText } from "@/components/business/money-text";

export default function AdminDashboard() {
  const role = useCurrentRole();
  const metrics = [
    { label: "出栏计划", value: MOCK_DATA.plans.length, unit: "条" },
    { label: "采购需求", value: MOCK_DATA.demands.length, unit: "条" },
    { label: "订单总数", value: MOCK_DATA.orders.length, unit: "笔" },
    { label: "撮合记录", value: MOCK_DATA.matchLogs.length, unit: "条" },
  ];

  return (
    <div className="space-y-5">
      <Card>
        <SectionTitle title="数据看板" subtitle={`当前角色：${role.name} · ${roleLabel[role.id]}`} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {metrics.map((m) => (
            <div key={m.label} className="rounded-xl border border-line bg-page p-4">
              <p className="text-sm text-muted">{m.label}</p>
              <p className="mt-1 text-3xl font-bold text-ink">{m.value}<span className="ml-1 text-sm text-muted">{m.unit}</span></p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle title="订单一览" subtitle="StatusTag 与 MoneyText 组件示例" />
        <div className="space-y-2">
          {MOCK_DATA.orders.map((order) => (
            <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3">
              <div>
                <p className="text-base font-semibold text-ink">{order.code} · {order.breed}</p>
                <p className="text-sm text-muted">{order.sellerName} → {order.buyerName}</p>
              </div>
              <div className="flex items-center gap-3">
                <MoneyText value={order.amountYuan} size="small" />
                <StatusTag status={order.status} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <p className="text-center text-xs text-muted">原型第 1 步 · 后台外壳与组件示例，业务功能后续步骤实现</p>
    </div>
  );
}
