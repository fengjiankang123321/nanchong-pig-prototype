"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { BigButton } from "@/components/business/big-button";
import { TabStrip, type TabItem } from "@/components/business/tab-strip";
import { DemandStatusTag } from "@/components/business/status-tag";
import { EmptyState } from "@/components/business/empty-state";
import { MoneyText } from "@/components/business/money-text";
import { useAppStore } from "@/lib/store";
import type { Demand } from "@/lib/types";

const FILTERS: { key: string; label: string; match: (d: Demand) => boolean }[] = [
  { key: "all", label: "全部", match: () => true },
  { key: "matching", label: "撮合中", match: (d) => d.status === "matching" },
  { key: "matched", label: "已匹配", match: (d) => d.status === "matched" },
  { key: "closed", label: "已关闭", match: (d) => d.status === "closed" },
];

export default function BuyPage() {
  const [active, setActive] = useState("all");
  const roleId = useAppStore((s) => s.currentRoleId);
  const demands = useAppStore((s) => s.demands);
  const closeDemand = useAppStore((s) => s.closeDemand);
  const showToast = useAppStore((s) => s.showToast);

  const mine = demands.filter((d) => d.buyerId === roleId);
  const filter = FILTERS.find((f) => f.key === active) ?? FILTERS[0];
  const shown = mine.filter(filter.match);
  const items: TabItem[] = FILTERS.map((f) => ({
    key: f.key, label: f.label, count: mine.filter(f.match).length,
  }));

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-ink">采购需求</h2>
          <p className="mt-0.5 text-sm text-muted">发布需求、查看撮合、管理台账</p>
        </div>
        <Link href="/m/buy/new">
          <BigButton className="w-auto px-4" variant="secondary">
            <Plus className="h-5 w-5" /> 发布
          </BigButton>
        </Link>
      </div>

      <Link href="/m/match">
        <BigButton>查看撮合结果</BigButton>
      </Link>

      <TabStrip items={items} active={active} onChange={setActive} />

      {shown.length === 0 ? (
        <EmptyState title="暂无需求" description="点发布添加采购需求" />
      ) : (
        <div className="space-y-3">
          {shown.map((demand) => (
            <Card key={demand.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-ink">{demand.breed} 采购</span>
                    <DemandStatusTag status={demand.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted">{demand.code} · {demand.cycle}</p>
                </div>
                {demand.status === "matching" && (
                  <button
                    type="button"
                    onClick={() => { closeDemand(demand.id); showToast("需求已关闭"); }}
                    className="flex min-h-touch shrink-0 items-center gap-1 rounded-lg border border-line px-2 text-sm text-muted"
                  >
                    <X className="h-4 w-4" /> 关闭
                  </button>
                )}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <p className="text-muted">数量 <span className="font-semibold text-ink">{demand.quantity} 头</span></p>
                <p className="text-muted">体重 <span className="font-semibold text-ink">{demand.weightMin}-{demand.weightMax}kg</span></p>
                <p className="text-muted">到场 <span className="font-semibold text-ink">{demand.location}</span></p>
                <p className="text-muted">最晚 <span className="font-semibold text-ink">{demand.arriveBy}</span></p>
                <p className="text-muted">付款 <span className="font-semibold text-ink">{demand.paymentTerm}</span></p>
                <p className="text-muted">报价 <MoneyText value={demand.priceMin} suffix={`-${demand.priceMax}`} size="small" /></p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
