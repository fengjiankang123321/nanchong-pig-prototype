"use client";

import { useParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { BigButton } from "@/components/business/big-button";
import { PlanStatusTag } from "@/components/business/status-tag";
import { MoneyText } from "@/components/business/money-text";
import { useAppStore } from "@/lib/store";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line py-2.5 last:border-0">
      <span className="shrink-0 text-sm text-muted">{label}</span>
      <span className="text-right text-base font-semibold text-ink">{value}</span>
    </div>
  );
}

export default function PlanDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const plan = useAppStore((s) => s.plans.find((p) => p.id === params.id));
  const confirmSale = useAppStore((s) => s.confirmSale);
  const withdrawPlan = useAppStore((s) => s.withdrawPlan);
  const showToast = useAppStore((s) => s.showToast);

  if (!plan) {
    return <div className="p-4"><Card><p className="text-base text-muted">计划不存在，可能已被移除。</p></Card></div>;
  }

  const onConfirm = () => {
    confirmSale(plan.id);
    showToast("已确认可售，计划进入撮合池");
    router.refresh();
  };

  const onWithdraw = () => {
    withdrawPlan(plan.id);
    showToast("计划已撤回");
    router.refresh();
  };

  return (
    <div className="space-y-4 p-4">
      <Card>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-ink">{plan.breed} · 出栏计划</h2>
            <p className="mt-1 text-sm text-muted">{plan.code}</p>
          </div>
          <PlanStatusTag status={plan.status} />
        </div>
      </Card>

      <Card>
        <p className="mb-1 text-base font-bold text-ink">计划详情</p>
        <Row label="申报主体" value={plan.sellerName} />
        <Row label="品种" value={plan.breed} />
        <Row label="出栏数量" value={`${plan.quantity} 头`} />
        <Row label="体重区间" value={`${plan.weightMin} - ${plan.weightMax} kg`} />
        <Row label="价格区间" value={<MoneyText value={plan.priceMin} suffix={`-${plan.priceMax} 元/kg`} size="small" />} />
        <Row label="计价方式" value={plan.priceRange} />
        <Row label="免疫检疫" value={plan.immune} />
        <Row label="装猪台" value={plan.loading} />
        <Row label="运输方式" value={plan.transport} />
        <Row label="出栏日期" value={plan.outDate} />
        <Row label="申报时间" value={plan.createdAt} />
      </Card>

      {plan.status === "pending_review" && (
        <div className="space-y-3">
          <BigButton onClick={onConfirm}>确认可售</BigButton>
          <BigButton variant="outline" onClick={onWithdraw}>撤回计划</BigButton>
          <p className="text-center text-xs text-muted">演示环境跳过后台审核，点确认可售即进入撮合池</p>
        </div>
      )}

      {plan.status === "in_pool" && (
        <Card className="bg-brand-soft/40">
          <p className="text-base font-semibold text-brand-deep">该计划已进入撮合池</p>
          <p className="mt-1 text-sm text-muted">在买猪页发布需求后，可到撮合结果页查看匹配卖方。</p>
        </Card>
      )}
    </div>
  );
}
