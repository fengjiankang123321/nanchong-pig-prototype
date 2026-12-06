"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { BigButton } from "@/components/business/big-button";
import { TabStrip, type TabItem } from "@/components/business/tab-strip";
import { PlanStatusTag } from "@/components/business/status-tag";
import { EmptyState } from "@/components/business/empty-state";
import { MoneyText } from "@/components/business/money-text";
import { useAppStore } from "@/lib/store";
import type { Plan } from "@/lib/types";

const FILTERS: { key: string; label: string; match: (p: Plan) => boolean }[] = [
  { key: "all", label: "全部", match: () => true },
  { key: "pending_review", label: "待审核", match: (p) => p.status === "pending_review" },
  { key: "in_pool", label: "在池可售", match: (p) => p.status === "in_pool" },
  { key: "matched", label: "已匹配", match: (p) => p.status === "matched" },
  { key: "done", label: "已完成", match: (p) => p.status === "completed" || p.status === "cancelled" },
];

export default function SellPage() {
  const [active, setActive] = useState("all");
  const roleId = useAppStore((s) => s.currentRoleId);
  const plans = useAppStore((s) => s.plans);
  const mine = plans.filter((p) => p.sellerId === roleId);
  const filter = FILTERS.find((f) => f.key === active) ?? FILTERS[0];
  const shown = mine.filter(filter.match);

  const items: TabItem[] = FILTERS.map((f) => ({
    key: f.key,
    label: f.label,
    count: mine.filter(f.match).length,
  }));

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-ink">出栏计划</h2>
          <p className="mt-0.5 text-sm text-muted">申报计划、确认可售、查看台账</p>
        </div>
        <Link href="/m/sell/new">
          <BigButton className="w-auto px-4" variant="secondary">
            <Plus className="h-5 w-5" /> 新建
          </BigButton>
        </Link>
      </div>

      <TabStrip items={items} active={active} onChange={setActive} />

      {shown.length === 0 ? (
        <EmptyState title="暂无计划" description="点右上角新建出栏计划" />
      ) : (
        <div className="space-y-3">
          {shown.map((plan) => (
            <Link key={plan.id} href={`/m/sell/${plan.id}`}>
              <Card>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-ink">{plan.breed}</span>
                      <PlanStatusTag status={plan.status} />
                    </div>
                    <p className="mt-1 text-sm text-muted">{plan.code}</p>
                  </div>
                  <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted" />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <p className="text-muted">数量 <span className="font-semibold text-ink">{plan.quantity} 头</span></p>
                  <p className="text-muted">体重 <span className="font-semibold text-ink">{plan.weightMin}-{plan.weightMax}kg</span></p>
                  <p className="text-muted">出栏日 <span className="font-semibold text-ink">{plan.outDate}</span></p>
                  <p className="text-muted">报价 <MoneyText value={plan.priceMin} suffix={`-${plan.priceMax} 元/kg`} size="small" /></p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
