"use client";

import Link from "next/link";
import { Home, Sprout, ShoppingBasket, ClipboardList, BarChart3, FlaskConical } from "lucide-react";
import { Card, SectionTitle } from "@/components/ui/card";
import { MOCK_DATA, useCurrentRole } from "@/lib/store";
import { roleLabel } from "@/lib/tokens";

const entrances = [
  { href: "/m/sell", label: "我要卖猪", desc: "出栏计划申报", icon: Sprout, color: "bg-brand-soft text-brand-deep" },
  { href: "/m/buy", label: "我要买猪", desc: "采购需求发布", icon: ShoppingBasket, color: "bg-blue-50 text-blue-700" },
  { href: "/m/orders", label: "我的订单", desc: "七状态流转", icon: ClipboardList, color: "bg-amber-50 text-amber-700" },
  { href: "/m/market", label: "价格行情", desc: "30 日走势与指导价", icon: BarChart3, color: "bg-red-50 text-red-700" },
];

export default function MobileHome() {
  const role = useCurrentRole();
  const notice = MOCK_DATA.notices[0];

  return (
    <div className="space-y-4 p-4">
      <Card className="bg-brand-soft/50">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-xl font-bold text-white">
            {role.name.slice(0, 1)}
          </span>
          <div>
            <p className="text-lg font-bold text-ink">{role.name}</p>
            <p className="text-sm text-muted">{roleLabel[role.id]} · {role.tier} · 信用分 {role.creditScore}</p>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-start gap-2">
          <span className="rounded bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand-deep">公告</span>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-ink">{notice.title}</p>
            <p className="mt-0.5 text-xs text-muted">{notice.date}</p>
          </div>
        </div>
      </Card>

      <div>
        <SectionTitle title="请选择服务" subtitle="首页仅四个业务入口" />
        <div className="grid grid-cols-2 gap-3">
          {entrances.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-24 flex-col justify-center rounded-card border border-line bg-white p-4 shadow-sm transition hover:border-brand"
              >
                <span className={`mb-2 flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-base font-bold text-ink">{item.label}</span>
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
        原型第 1 步 · 外壳与设计系统 · 数据均为本地 mock
      </p>
    </div>
  );
}
