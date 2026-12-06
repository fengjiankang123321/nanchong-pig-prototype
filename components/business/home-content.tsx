"use client";

import Link from "next/link";
import { Sprout, ShoppingBasket, ClipboardList, BarChart3, ChevronRight, FlaskConical } from "lucide-react";
import { Card, SectionTitle } from "@/components/ui/card";
import { unreadCount, useAppStore, useCurrentRole } from "@/lib/store";
import { roleLabel } from "@/lib/tokens";

const entrances = [
  { href: "/m/sell", label: "我要卖猪", desc: "出栏计划申报与台账", icon: Sprout, color: "bg-brand-soft text-brand-deep" },
  { href: "/m/buy", label: "我要买猪", desc: "采购需求发布与撮合", icon: ShoppingBasket, color: "bg-blue-50 text-blue-700" },
  { href: "/m/orders", label: "我的订单", desc: "七状态流转与交割", icon: ClipboardList, color: "bg-amber-50 text-amber-700" },
  { href: "/m/market", label: "价格行情", desc: "30 日走势与指导价", icon: BarChart3, color: "bg-red-50 text-red-700" },
];

/** 首页内容：四大入口 + 待办条 + 公告，供 /m 与 /m/home 复用 */
export function HomeContent() {
  const role = useCurrentRole();
  const roleId = useAppStore((s) => s.currentRoleId);
  const plans = useAppStore((s) => s.plans);
  const demands = useAppStore((s) => s.demands);
  const orders = useAppStore((s) => s.orders);
  const messages = useAppStore((s) => s.messages);
  const notices = useAppStore((s) => s.notices);

  const myPlans = plans.filter((p) => p.sellerId === roleId);
  const todos = [
    { label: "待确认可售", count: myPlans.filter((p) => p.status === "pending_review").length, href: "/m/sell" },
    { label: "撮合中需求", count: demands.filter((d) => d.status === "matching").length, href: "/m/match" },
    { label: "待确认订单", count: orders.filter((o) => o.status === "pending").length, href: "/m/orders" },
    { label: "未读消息", count: unreadCount(messages), href: "/m/messages" },
  ];
  const notice = notices[0];

  return (
    <div className="space-y-4 p-4">
      <Card className="bg-brand-soft/50">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-xl font-bold text-white">
            {role.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="text-lg font-bold text-ink">{role.name}</p>
            <p className="text-sm text-muted">{roleLabel[role.id]} · {role.tier} · 信用分 {role.creditScore}</p>
          </div>
        </div>
      </Card>

      <Card>
        <p className="mb-2 text-base font-bold text-ink">我的待办</p>
        <div className="grid grid-cols-4 gap-2">
          {todos.map((todo) => (
            <Link
              key={todo.label}
              href={todo.href}
              className="flex flex-col items-center rounded-xl bg-page px-1 py-3 text-center hover:bg-brand-soft/50"
            >
              <span className="text-2xl font-bold tabular-nums text-brand-deep">{todo.count}</span>
              <span className="mt-1 text-xs text-muted">{todo.label}</span>
            </Link>
          ))}
        </div>
      </Card>

      <Link href="/m/notice">
        <Card>
          <div className="flex items-start gap-2">
            <span className="rounded bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand-deep">公告</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-ink">{notice.title}</p>
              <p className="mt-0.5 text-xs text-muted">{notice.date} · 平台运营方</p>
            </div>
            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
          </div>
        </Card>
      </Link>

      <div>
        <SectionTitle title="请选择服务" subtitle="首页仅四个业务入口" />
        <div className="grid grid-cols-2 gap-3">
          {entrances.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-28 flex-col justify-center rounded-card border border-line bg-white p-4 shadow-sm transition hover:border-brand"
              >
                <span className={`mb-2 flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="flex items-center justify-between text-base font-bold text-ink">
                  {item.label}<ChevronRight className="h-4 w-4 text-muted" />
                </span>
                <span className="mt-0.5 text-xs text-muted">{item.desc}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <Link
        href="/m/test"
        className="flex min-h-touch items-center justify-between rounded-card border border-dashed border-brand bg-white p-4"
      >
        <span className="flex items-center gap-2 text-base font-semibold text-brand-deep">
          <FlaskConical className="h-5 w-5" /> 数据测试页
        </span>
        <span className="text-sm text-muted">查看 mock 数据 →</span>
      </Link>

      <p className="pb-2 text-center text-xs text-muted">
        原型第 2 步 · 业务主线页面 · 数据均为本地 mock
      </p>
    </div>
  );
}
