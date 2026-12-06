"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { Card, SectionTitle } from "@/components/ui/card";
import { Pill } from "@/components/business/admin-ui";
import { MoneyText } from "@/components/business/money-text";
import { useAppStore, unreadCount } from "@/lib/store";

export default function AdminDashboard() {
  const plans = useAppStore((s) => s.plans);
  const demands = useAppStore((s) => s.demands);
  const orders = useAppStore((s) => s.orders);
  const messages = useAppStore((s) => s.messages);
  const roles = useAppStore((s) => s.roles);
  const tickets = useAppStore((s) => s.tickets);
  const prices = useAppStore((s) => s.prices);
  const guides = useAppStore((s) => s.guides);

  const completed = orders.filter((o) => o.status === "completed");
  const totalAmount = completed.reduce((sum, o) => sum + o.settlement.amountYuan, 0);
  const metrics = [
    { label: "累计成交额", value: <MoneyText value={totalAmount} size="default" />, tone: "text-money" },
    { label: "待确认订单", value: orders.filter((o) => o.status === "pending").length, unit: "笔" },
    { label: "在池可售计划", value: plans.filter((p) => p.status === "in_pool").length, unit: "条" },
    { label: "撮合中需求", value: demands.filter((d) => d.status === "matching").length, unit: "条" },
    { label: "待处理工单", value: tickets.filter((t) => t.status === "待处理").length, unit: "件" },
    { label: "未读消息", value: unreadCount(messages), unit: "条" },
  ];

  const trend = prices.slice(-7).map((p) => ({ date: p.date.slice(5), price: p.priceYuan }));

  const pendingItems = [
    { label: "待审核主体", count: roles.filter((r) => r.auditStatus === "待审核").length, href: "/admin/review", note: "前往主体审核" },
    { label: "待处理工单", count: tickets.filter((t) => t.status === "待处理").length, href: "/admin/tickets", note: "前往纠纷工单" },
    { label: "待确认订单", count: orders.filter((o) => o.status === "pending").length, href: "/admin/orders", note: "前往订单管理" },
    { label: "价格指导维护", count: guides.length, href: "/admin/prices", note: "前往价格录入" },
  ];

  return (
    <div className="space-y-5">
      <Card>
        <SectionTitle title="数据看板" subtitle="指标取自前端状态，操作后即时刷新" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {metrics.map((m) => (
            <div key={m.label} className="rounded-xl border border-line bg-page p-4">
              <p className="text-sm text-muted">{m.label}</p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-ink">
                {m.value}
                {"unit" in m && m.unit && <span className="ml-1 text-sm font-medium text-muted">{m.unit}</span>}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle title="近 7 日价格走势" subtitle="外三元均价，数据来自价格录入页维护的行情表" />
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis domain={["dataMin - 0.3", "dataMax + 0.3"]} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => [`¥${Number(value).toFixed(2)}`, "均价"]} />
              <Line type="monotone" dataKey="price" stroke="#15803d" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <SectionTitle title="待处理事项" subtitle="点击任一项跳转到对应处理页面" />
        <div className="space-y-2">
          {pendingItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex min-h-touch items-center justify-between gap-3 rounded-xl border border-line p-3 hover:border-brand"
            >
              <div className="flex items-center gap-3">
                <Pill tone={item.count > 0 ? "amber" : "green"}>{item.count}</Pill>
                <div>
                  <p className="text-base font-semibold text-ink">{item.label}</p>
                  <p className="text-sm text-muted">{item.note}</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted" />
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
