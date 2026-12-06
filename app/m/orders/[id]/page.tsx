"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { AlertTriangle, Check, Clock, FileCheck2, Scale, Truck, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BigButton } from "@/components/business/big-button";
import { StatusTag } from "@/components/business/status-tag";
import { MoneyText } from "@/components/business/money-text";
import { WeightText } from "@/components/business/weight-text";
import { StepBar } from "@/components/business/step-bar";
import { FormField } from "@/components/business/form-field";
import { MOCK_DATA, useAppStore } from "@/lib/store";
import { calcSettlement, FLOW_STEPS, STATUS_STEP, nextActionLabel, todayText } from "@/lib/domain";
import type { DeliveryInput } from "@/lib/store";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line py-2.5 last:border-0">
      <span className="shrink-0 text-base text-muted">{label}</span>
      <span className="text-right text-base font-semibold text-ink">{value}</span>
    </div>
  );
}

function daysUntil(dueDate: string): number {
  const today = new Date(`${todayText()}T00:00:00`);
  const due = new Date(`${dueDate}T00:00:00`);
  return Math.round((due.getTime() - today.getTime()) / 86400000);
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const order = useAppStore((s) => s.orders.find((o) => o.id === params.id));
  const roleId = useAppStore((s) => s.currentRoleId);
  const tickets = useAppStore((s) => s.tickets);
  const advanceOrder = useAppStore((s) => s.advanceOrder);
  const showToast = useAppStore((s) => s.showToast);

  const [delivery, setDelivery] = useState<DeliveryInput>({
    quarantineCert: "", testReport: "", earTag: "", vehicleNo: "", carrier: "",
  });
  const [reweight, setReweight] = useState("");
  const [deduction, setDeduction] = useState("0");
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (previewImage) URL.revokeObjectURL(previewImage); }, [previewImage]);

  if (!order) {
    return <div className="p-4"><Card><p className="text-base text-muted">订单不存在，可能已被移除。</p></Card></div>;
  }

  const action = nextActionLabel(order.status, roleId);
  const ticket = tickets.find((t) => t.orderCode === order.code);
  const creditOrder = MOCK_DATA.creditOrders.find((c) => c.orderCode === order.code);

  const doConfirm = () => {
    advanceOrder(order.id, "confirm");
    showToast("订单已确认，进入待交割");
  };
  const doUpload = () => {
    if (!delivery.quarantineCert.trim() || !delivery.vehicleNo.trim()) {
      showToast("请填写检疫证号与车牌号");
      return;
    }
    advanceOrder(order.id, "uploadDelivery", { delivery });
    showToast("票证已上传，进入交割中");
  };
  const doReweight = () => {
    const rw = Number(reweight);
    const dd = Number(deduction || "0");
    if (!reweight || !Number.isFinite(rw) || rw <= 0) {
      showToast("请填写有效的复磅重量");
      return;
    }
    advanceOrder(order.id, "reweight", { reweight: { reweightKg: rw, deductionKg: dd } });
    showToast("复磅已录入，结算金额已更新");
  };
  const doConfirmDelivery = () => {
    advanceOrder(order.id, "confirmDelivery");
    showToast("交割完成，进入待结算");
  };
  const doPay = () => {
    advanceOrder(order.id, "pay");
    showToast("付款成功，订单已完成");
  };
  const doRate = () => {
    advanceOrder(order.id, "rate");
    showToast("互评完成，订单已归档");
  };

  const rw = Number(reweight || "0");
  const dd = Number(deduction || "0");
  const settle = reweight && Number.isFinite(rw) && rw > 0
    ? calcSettlement(order.totalKg, rw, dd, order.priceYuan)
    : null;

  const onPickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewImage) URL.revokeObjectURL(previewImage);
    setPreviewImage(URL.createObjectURL(file));
  };

  return (
    <div className="space-y-4 p-4">
      <Card>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-ink">{order.breed} 交易详情</h2>
            <p className="mt-1 text-sm text-muted">{order.code}</p>
          </div>
          <StatusTag status={order.status} />
        </div>
        <div className="mt-4">
          <StepBar steps={[...FLOW_STEPS]} current={STATUS_STEP[order.status]} />
        </div>
      </Card>

      <Card>
        <div className="mb-1 flex items-center gap-2">
          <FileCheck2 className="h-5 w-5 text-brand" />
          <p className="text-base font-bold text-ink">电子交易确认单</p>
        </div>
        <Row label="卖方 / 买方" value={`${order.sellerName} / ${order.buyerName}`} />
        <Row label="品种 / 数量" value={`${order.breed} · ${order.quantity} 头`} />
        <Row label="合同重量" value={<WeightText value={order.totalKg} />} />
        <Row label="成交单价" value={`¥${order.priceYuan} /kg`} />
        <Row label="计价方式" value={order.priceMode === "固定" ? "一口价" : "区间价取交集"} />
        <Row label="合同金额" value={<MoneyText value={order.amountYuan} size="small" />} />
        <Row label="付款方式" value={order.paymentTerm} />
        <Row label="到场地点" value={order.location} />
        <Row label="约定交期" value={order.deliverDate} />
      </Card>

      {order.status === "abnormal" && (
        <Card className="border-red-200 bg-red-50/50">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <p className="text-base font-bold text-red-700">异常工单处理中</p>
          </div>
          <div className="mt-2">
            <Row label="工单编号" value={ticket?.id ?? "暂无"} />
            <Row label="处理状态" value={ticket?.status ?? "待处理"} />
            <Row label="处理意见" value={ticket?.handleNote || "等待运营人员核实"} />
            <Row label="异常说明" value={order.delivery.qualityResult || "等待复核"} />
          </div>
        </Card>
      )}

      {order.status === "pending" && action && (
        <BigButton onClick={doConfirm}>{action}</BigButton>
      )}

      {order.status === "to_deliver" && (
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-brand" />
            <p className="text-base font-bold text-ink">上传票证与承运信息</p>
          </div>
          <FormField label="检疫证明编号" required>
            <Input placeholder="如 Q20261208001" value={delivery.quarantineCert} onChange={(e) => setDelivery({ ...delivery, quarantineCert: e.target.value })} />
          </FormField>
          <FormField label="检测报告编号">
            <Input placeholder="如 T20261208001" value={delivery.testReport} onChange={(e) => setDelivery({ ...delivery, testReport: e.target.value })} />
          </FormField>
          <FormField label="耳标范围">
            <Input placeholder="如 5103001-5103200" value={delivery.earTag} onChange={(e) => setDelivery({ ...delivery, earTag: e.target.value })} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="车牌号" required>
              <Input placeholder="如 川R·A1234" value={delivery.vehicleNo} onChange={(e) => setDelivery({ ...delivery, vehicleNo: e.target.value })} />
            </FormField>
            <FormField label="承运人">
              <Input placeholder="如 南充顺达物流" value={delivery.carrier} onChange={(e) => setDelivery({ ...delivery, carrier: e.target.value })} />
            </FormField>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-ink">票证图片（本地预览，不上传服务器）</p>
            <input ref={fileRef} type="file" accept="image/*" onChange={onPickImage} className="hidden" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="min-h-touch w-full rounded-xl border border-dashed border-brand bg-brand-soft/30 px-4 text-base font-semibold text-brand-deep"
            >
              选择检疫证明或检测报告图片
            </button>
            {previewImage && (
              <div className="relative mt-2 w-fit">
                <img src={previewImage} alt="票证预览" className="h-28 w-28 rounded-xl object-cover" />
                <button
                  type="button"
                  onClick={() => { URL.revokeObjectURL(previewImage); setPreviewImage(null); }}
                  className="absolute -right-3 -top-3 flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white"
                  aria-label="移除图片"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
          <BigButton onClick={doUpload}>提交票证，开始交割</BigButton>
        </Card>
      )}

      {order.status === "delivering" && (
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-brand" />
            <p className="text-base font-bold text-ink">复磅录入与实时结算</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="复磅重量(kg)" required>
              <Input type="number" inputMode="decimal" placeholder={String(order.totalKg)} value={reweight} onChange={(e) => setReweight(e.target.value)} />
            </FormField>
            <FormField label="扣杂(kg)">
              <Input type="number" inputMode="decimal" value={deduction} onChange={(e) => setDeduction(e.target.value)} />
            </FormField>
          </div>
          {settle && (
            <div className="space-y-2 rounded-xl bg-page p-3">
              <Row
                label="计价依据"
                value={settle.inTolerance ? "允差 ±2% 内 · 按合同量" : "超出 ±2% · 按实测重量"}
              />
              <Row label="计价基准重量" value={<WeightText value={settle.baseWeightKg} />} />
              <Row label="扣杂后结算重量" value={<WeightText value={settle.settleWeightKg} />} />
              <Row label="结算金额" value={<MoneyText value={settle.amountYuan} size="small" />} />
            </div>
          )}
          <BigButton variant="secondary" onClick={doReweight}>保存复磅数据</BigButton>
          {order.delivery.reweightKg !== null && (
            <BigButton onClick={doConfirmDelivery}>确认交割完成</BigButton>
          )}
        </Card>
      )}

      {order.status === "to_settle" && (
        <Card className="space-y-3">
          <p className="text-base font-bold text-ink">待结算</p>
          <Row label="结算重量" value={<WeightText value={order.settlement.settleWeightKg || order.delivery.reweightKg || order.totalKg} />} />
          <Row label="应付金额" value={<MoneyText value={order.settlement.amountYuan || order.amountYuan} size="small" />} />
          {creditOrder && !creditOrder.settled && (
            <div className="rounded-xl bg-amber-50 p-3">
              <p className="text-base font-bold text-amber-800">账期还款提醒</p>
              <Row label="到期日" value={creditOrder.dueDate} />
              <Row label="剩余天数" value={`${daysUntil(creditOrder.dueDate)} 天`} />
              <Row label="已用授信" value={<MoneyText value={creditOrder.amountYuan} size="small" />} />
            </div>
          )}
          <BigButton onClick={doPay}>确认付款并开票</BigButton>
        </Card>
      )}

      {order.status === "completed" && (
        <Card className="space-y-3">
          <p className="text-base font-bold text-ink">结算完成</p>
          <Row label="对账单号" value={order.settlement.statementNo || "—"} />
          <Row label="结算重量" value={<WeightText value={order.settlement.settleWeightKg} />} />
          <Row label="结算金额" value={<MoneyText value={order.settlement.amountYuan} size="small" />} />
          <Row label="发票类型" value={order.settlement.invoiceType || "—"} />
          {!order.ratingDone && <BigButton onClick={doRate}>评价归档</BigButton>}
          {order.ratingDone && (
            <p className="flex items-center gap-2 text-base font-semibold text-brand-deep">
              <Check className="h-5 w-5" /> 双方已互评，订单已归档
            </p>
          )}
        </Card>
      )}

      <Card>
        <p className="mb-3 flex items-center gap-2 text-base font-bold text-ink">
          <Clock className="h-5 w-5 text-brand" /> 订单时间轴
        </p>
        <div className="space-y-0">
          {order.timeline.map((item, index) => (
            <div key={`${item.status}-${index}`} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-base font-bold text-white">
                  {index + 1}
                </span>
                {index < order.timeline.length - 1 && <span className="w-px flex-1 bg-line" />}
              </div>
              <div className="pb-4">
                <p className="text-base font-semibold text-ink">{item.label}</p>
                <p className="mt-0.5 text-sm text-muted">{item.time} · {item.operator}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
