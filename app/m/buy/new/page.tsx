"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/business/form-field";
import { BigButton } from "@/components/business/big-button";
import { hasCreditLine, useAppStore, useCurrentRole } from "@/lib/store";
import { validateDemandForm, type FieldErrors, type DemandFormValues } from "@/lib/validators";

const BREEDS = ["外三元", "内三元", "土杂"];

export default function NewDemandPage() {
  const router = useRouter();
  const role = useCurrentRole();
  const wallet = useAppStore((s) => s.wallet);
  const addDemand = useAppStore((s) => s.addDemand);
  const showToast = useAppStore((s) => s.showToast);
  const credit = hasCreditLine(wallet);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState<DemandFormValues>({
    breed: BREEDS[0],
    weightMin: "",
    weightMax: "",
    quantity: "",
    priceMin: "",
    priceMax: "",
    location: "",
    paymentTerm: "现结",
    arriveBy: "",
    cycle: "按日",
  });

  const set = (key: keyof DemandFormValues, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = () => {
    const found = validateDemandForm(form, credit);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      showToast("请检查标红的必填项");
      return;
    }
    const id = addDemand({
      breed: form.breed,
      weightMin: Number(form.weightMin),
      weightMax: Number(form.weightMax),
      quantity: Number(form.quantity),
      priceMin: Number(form.priceMin),
      priceMax: Number(form.priceMax),
      location: form.location.trim(),
      paymentTerm: form.paymentTerm,
      arriveBy: form.arriveBy,
      cycle: form.cycle,
    });
    showToast("采购需求已发布");
    router.push("/m/buy");
    void id;
  };

  return (
    <div className="space-y-4 p-4">
      <div>
        <h2 className="text-xl font-bold text-ink">发布采购需求</h2>
        <p className="mt-0.5 text-sm text-muted">采购方 {role.name} · 需求进入智能撮合池</p>
      </div>

      <Card className="space-y-4">
        <FormField label="品种" required error={errors.breed}>
          <Select value={form.breed} onChange={(e) => set("breed", e.target.value)}>
            {BREEDS.map((b) => <option key={b} value={b}>{b}</option>)}
          </Select>
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="最小体重(kg)" required error={errors.weightMin}>
            <Input type="number" inputMode="decimal" placeholder="110" value={form.weightMin} onChange={(e) => set("weightMin", e.target.value)} />
          </FormField>
          <FormField label="最大体重(kg)" required error={errors.weightMax}>
            <Input type="number" inputMode="decimal" placeholder="130" value={form.weightMax} onChange={(e) => set("weightMax", e.target.value)} />
          </FormField>
        </div>

        <FormField label="采购数量（头）" required error={errors.quantity}>
          <Input type="number" inputMode="numeric" placeholder="如 220" value={form.quantity} onChange={(e) => set("quantity", e.target.value)} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="最低单价(元/kg)" required error={errors.priceMin}>
            <Input type="number" inputMode="decimal" step="0.1" placeholder="15.0" value={form.priceMin} onChange={(e) => set("priceMin", e.target.value)} />
          </FormField>
          <FormField label="最高单价(元/kg)" required error={errors.priceMax}>
            <Input type="number" inputMode="decimal" step="0.1" placeholder="16.2" value={form.priceMax} onChange={(e) => set("priceMax", e.target.value)} />
          </FormField>
        </div>

        <FormField label="到场地点" required error={errors.location}>
          <Input placeholder="如 南充市高坪区" value={form.location} onChange={(e) => set("location", e.target.value)} />
        </FormField>

        <FormField
          label="付款方式"
          required
          error={errors.paymentTerm}
          hint={credit ? "当前主体已有平台授信，可选账期（≤30天）" : "当前主体无授信额度，仅可选现结"}
        >
          <Select value={form.paymentTerm} onChange={(e) => set("paymentTerm", e.target.value)}>
            <option value="现结">现结</option>
            <option value="账期" disabled={!credit}>账期（≤30天）{credit ? "" : " · 无授信"}</option>
          </Select>
        </FormField>

        <FormField label="最晚到场日期" required error={errors.arriveBy}>
          <Input type="date" value={form.arriveBy} onChange={(e) => set("arriveBy", e.target.value)} />
        </FormField>

        <FormField label="采购周期">
          <Select value={form.cycle} onChange={(e) => set("cycle", e.target.value)}>
            <option value="按日">按日</option>
            <option value="按周">按周</option>
          </Select>
        </FormField>
      </Card>

      <BigButton onClick={submit}>发布需求</BigButton>
    </div>
  );
}
