"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { BigButton } from "@/components/business/big-button";
import { MatchScoreBar } from "@/components/business/match-score-bar";
import { EmptyState } from "@/components/business/empty-state";
import { MoneyText } from "@/components/business/money-text";
import { MOCK_DATA, useAppStore } from "@/lib/store";
import { buildMatchCandidates } from "@/lib/domain";

export default function MatchPage() {
  const router = useRouter();
  const roleId = useAppStore((s) => s.currentRoleId);
  const demands = useAppStore((s) => s.demands);
  const plans = useAppStore((s) => s.plans);
  const acceptMatch = useAppStore((s) => s.acceptMatch);
  const showToast = useAppStore((s) => s.showToast);
  const weights = useAppStore((s) => s.weights);

  const myDemand = demands.find((d) => d.buyerId === roleId && d.status === "matching") ?? demands.find((d) => d.status === "matching");

  const candidates = useMemo(
    () => (myDemand ? buildMatchCandidates(myDemand, plans, MOCK_DATA.roles, 3, weights) : []),
    [myDemand, plans, weights],
  );

  const accept = (planId: string, priceYuan: number) => {
    if (!myDemand) return;
    const orderId = acceptMatch(planId, myDemand.id, priceYuan);
    if (orderId) {
      showToast("撮合成功，已生成订单");
      router.push(`/m/orders/${orderId}`);
    }
  };

  return (
    <div className="space-y-4 p-4">
      <div>
        <h2 className="text-xl font-bold text-ink">智能撮合结果</h2>
        <p className="mt-0.5 text-sm text-muted">
          {myDemand ? `需求 ${myDemand.code} · 六因子加权排序` : "当前没有撮合中的采购需求"}
        </p>
      </div>

      {candidates.length === 0 ? (
        <EmptyState title="暂无匹配卖方" description="请先在买猪页发布采购需求，并确保有在池计划" />
      ) : (
        <>
          <Card className="bg-brand-soft/40">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-brand" />
              <p className="text-base font-bold text-brand-deep">为您匹配到 {candidates.length} 个卖方</p>
            </div>
            <p className="mt-1 text-sm text-muted">按区域、体重、数量、价格、信用、合作六项综合评分</p>
          </Card>

          {candidates.map((c, index) => (
            <Card key={c.plan.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{index + 1}</span>
                    <span className="text-base font-bold text-ink">{c.plan.sellerName}</span>
                    <span className="rounded bg-page px-2 py-0.5 text-xs text-muted">{c.plan.breed}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {c.plan.quantity} 头 · {c.plan.weightMin}-{c.plan.weightMax}kg · 成交价 <MoneyText value={c.priceYuan} suffix="元/kg" size="small" />
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-2xl font-bold text-brand-deep">{c.score}</p>
                  <p className="text-xs text-muted">综合分</p>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-page p-3">
                <MatchScoreBar factors={c.factors} />
              </div>

              <p className="mt-3 flex items-start gap-1.5 text-sm text-muted">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span>推荐理由：{c.reason}</span>
              </p>

              <div className="mt-3">
                <BigButton onClick={() => accept(c.plan.id, c.priceYuan)}>
                  接受撮合 <ArrowRight className="h-5 w-5" />
                </BigButton>
              </div>
            </Card>
          ))}
        </>
      )}
    </div>
  );
}
