"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/business/form-field";
import { BigButton } from "@/components/business/big-button";
import { useAppStore, useCurrentRole } from "@/lib/store";
import { validatePlanForm, type FieldErrors, type PlanFormValues } from "@/lib/validators";

const BREEDS = ["外三元", "内三元", "土杂"];
const TRANSPORTS = ["平台代办运输", "自运"];
const PRICE_MODES = ["区间价", "一口价"];

export default function NewPlanPage() {
  const router = useRouter();
  const role = useCurrentRole();
  const addPlan = useAppStore((s) => s.addPlan);
  const showToast = useAppStore((s) => s.showToast);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState<PlanFormValues>({
    breed: BREEDS[0],
    quantity: "",
    weightMin: "",
    weightMax: "",
    priceMin: "",
    priceMax: "",
    immune: "已免疫，附检疫证明",
    loading: "有装猪台",
    transport: TRANSPORTS[0],
    outDate: "",
    priceRange: "区间价",
  });

  const set = (key: keyof PlanFormValues, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const submit = () => {
    const found = validatePlanForm(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      showToast("请检查标红的必填项");
      return;
    }
    const id = addPlan({
      breed: form.breed,
      quantity: Number(form.quantity),
      weightMin: Number(form.weightMin),
      weightMax: Number(form.weightMax),
      priceMin: Number(form.priceMin),
      priceMax: Number(form.priceMax),
      immune: form.immune.trim(),
      loading: form.loading,
      transport: form.transport,
      outDate: form.outDate,
      priceRange: form.priceRange,
    });
    showToast("出栏计划已提交，等待确认可售");
    router.push(`/m/sell/${id}`);
  };

  return (
    <div className="space-y-4 p-4">
      <div>
        <h2 className="text-xl font-bold text-ink">新建出栏计划</h2>
        <p className="mt-0.5 text-sm text-muted">申报人 {role.name} · 出栏日前至少 3 天申报</p>
      </div>

      <Card className="space-y-4">
        <FormField label="品种" required error={errors.breed}>
          <Select value={form.breed} onChange={(e) => set("breed", e.target.value)}>
            {BREEDS.map((b) => <option key={b} value={b}>{b}</option>)}
          </Select>
        </FormField>

        <FormField label="出栏数量（头）" required error={errors.quantity}>
          <Input type="number" inputMode="numeric" placeholder="如 200" value={form.quantity} onChange={(e) => set("quantity", e.target.value)} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="最小体重(kg)" required error={errors.weightMin}>
            <Input type="number" inputMode="decimal" placeholder="110" value={form.weightMin} onChange={(e) => set("weightMin", e.target.value)} />
          </FormField>
          <FormField label="最大体重(kg)" required error={errors.weightMax}>
            <Input type="number" inputMode="decimal" placeholder="130" value={form.weightMax} onChange={(e) => set("weightMax", e.target.value)} />
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="最低单价(元/kg)" required error={errors.priceMin}>
            <Input type="number" inputMode="decimal" step="0.1" placeholder="15.2" value={form.priceMin} onChange={(e) => set("priceMin", e.target.value)} />
          </FormField>
          <FormField label="最高单价(元/kg)" required error={errors.priceMax}>
            <Input type="number" inputMode="decimal" step="0.1" placeholder="16.0" value={form.priceMax} onChange={(e) => set("priceMax", e.target.value)} />
          </FormField>
        </div>

        <FormField label="计价方式" required>
          <Select value={form.priceRange} onChange={(e) => set("priceRange", e.target.value)}>
            {PRICE_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
        </FormField>

        <FormField label="免疫检疫情况" required error={errors.immune}>
          <Input placeholder="如 已免疫，附检疫证明" value={form.immune} onChange={(e) => set("immune", e.target.value)} />
        </FormField>

        <FormField label="装猪台" hint="有没有装猪台，方便买家评估装车条件">
          <Select value={form.loading} onChange={(e) => set("loading", e.target.value)}>
            <option value="有装猪台">有装猪台</option>
            <option value="无装猪台">无装猪台</option>
          </Select>
        </FormField>

        <FormField label="运输方式">
          <Select value={form.transport} onChange={(e) => set("transport", e.target.value)}>
            {TRANSPORTS.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
        </FormField>

        <FormField label="出栏日期" required error={errors.outDate}>
          <Input type="date" value={form.outDate} onChange={(e) => set("outDate", e.target.value)} />
        </FormField>
      </Card>

      <BigButton onClick={submit}>提交出栏计划</BigButton>
    </div>
  );
}
