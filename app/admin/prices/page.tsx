"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Card, SectionTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TableBox, Pill } from "@/components/business/admin-ui";
import { BigButton } from "@/components/business/big-button";
import { useAppStore } from "@/lib/store";
import type { GuidePrice } from "@/lib/types";

interface GuideDraft {
  min: string;
  max: string;
  trend: GuidePrice["trend"];
}

export default function PricesPage() {
  const guides = useAppStore((s) => s.guides);
  const prices = useAppStore((s) => s.prices);
  const updateGuide = useAppStore((s) => s.updateGuide);
  const updatePrice = useAppStore((s) => s.updatePrice);
  const showToast = useAppStore((s) => s.showToast);

  const [drafts, setDrafts] = useState<Record<string, GuideDraft>>(() => {
    const init: Record<string, GuideDraft> = {};
    guides.forEach((g) => {
      init[`${g.breed}-${g.weightBand}`] = { min: String(g.min), max: String(g.max), trend: g.trend };
    });
    return init;
  });
  const [lastPrices, setLastPrices] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    prices.slice(-3).forEach((p) => { init[p.date] = String(p.priceYuan); });
    return init;
  });

  const keyOf = (g: GuidePrice) => `${g.breed}-${g.weightBand}`;
  const setDraft = (key: string, patch: Partial<GuideDraft>) => {
    setDrafts((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  };

  const saveGuide = (g: GuidePrice) => {
    const d = drafts[keyOf(g)];
    const min = Number(d.min);
    const max = Number(d.max);
    if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || max < min) {
      showToast("请输入有效的价格区间");
      return;
    }
    updateGuide(g.breed, g.weightBand, { min, max, trend: d.trend });
    showToast(`${g.breed} ${g.weightBand} 指导价已保存，行情页已同步`);
  };

  const savePrice = (date: string) => {
    const value = Number(lastPrices[date]);
    if (!Number.isFinite(value) || value <= 0) {
      showToast("请输入有效价格");
      return;
    }
    updatePrice(date, value);
    showToast(`${date} 行情价已保存，走势图已同步`);
  };

  return (
    <div className="space-y-5">
      <Card>
        <SectionTitle title="价格录入" subtitle="行内编辑后保存，移动端行情页的指导价与走势图同步变化" />
      </Card>

      <Card>
        <SectionTitle title="分品种指导价" subtitle="单位 元/kg，含体重段与涨跌趋势" />
        <TableBox>
          <thead className="border-b border-line bg-page text-muted">
            <tr>
              <th className="px-3 py-3 font-semibold">品种</th>
              <th className="px-3 py-3 font-semibold">体重段</th>
              <th className="px-3 py-3 font-semibold">最低价</th>
              <th className="px-3 py-3 font-semibold">最高价</th>
              <th className="px-3 py-3 font-semibold">趋势</th>
              <th className="px-3 py-3 text-right font-semibold">操作</th>
            </tr>
          </thead>
          <tbody>
            {guides.map((g) => {
              const key = keyOf(g);
              const draft = drafts[key] ?? { min: String(g.min), max: String(g.max), trend: g.trend };
              return (
                <tr key={key} className="border-b border-line last:border-0">
                  <td className="px-3 py-2 font-semibold text-ink">{g.breed}</td>
                  <td className="px-3 py-2 text-muted">{g.weightBand}</td>
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      step="0.1"
                      value={draft.min}
                      onChange={(e) => setDraft(key, { min: e.target.value })}
                      className="min-h-10 w-24 px-2 py-1"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      step="0.1"
                      value={draft.max}
                      onChange={(e) => setDraft(key, { max: e.target.value })}
                      className="min-h-10 w-24 px-2 py-1"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={draft.trend}
                      onChange={(e) => setDraft(key, { trend: e.target.value as GuidePrice["trend"] })}
                      className="min-h-10 rounded-xl border border-line bg-white px-2 text-sm"
                    >
                      <option value="up">上行</option>
                      <option value="flat">平稳</option>
                      <option value="down">下行</option>
                    </select>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => saveGuide(g)}
                      className="inline-flex min-h-touch items-center gap-1 rounded-lg bg-brand px-3 text-sm font-semibold text-white"
                    >
                      <Save className="h-4 w-4" /> 保存
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableBox>
      </Card>

      <Card>
        <SectionTitle title="最近行情价" subtitle="外三元最近 3 日均价，保存后行情页折线同步" />
        <TableBox>
          <thead className="border-b border-line bg-page text-muted">
            <tr>
              <th className="px-3 py-3 font-semibold">日期</th>
              <th className="px-3 py-3 font-semibold">品种</th>
              <th className="px-3 py-3 font-semibold">价格（元/kg）</th>
              <th className="px-3 py-3 text-right font-semibold">操作</th>
            </tr>
          </thead>
          <tbody>
            {prices.slice(-3).reverse().map((p) => (
              <tr key={p.date} className="border-b border-line last:border-0">
                <td className="px-3 py-2 font-semibold text-ink">{p.date}</td>
                <td className="px-3 py-2"><Pill tone="blue">{p.breed}</Pill></td>
                <td className="px-3 py-2">
                  <Input
                    type="number"
                    step="0.1"
                    value={lastPrices[p.date] ?? String(p.priceYuan)}
                    onChange={(e) => setLastPrices((prev) => ({ ...prev, [p.date]: e.target.value }))}
                    className="min-h-10 w-24 px-2 py-1"
                  />
                </td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => savePrice(p.date)}
                    className="inline-flex min-h-touch items-center gap-1 rounded-lg bg-brand px-3 text-sm font-semibold text-white"
                  >
                    <Save className="h-4 w-4" /> 保存
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </TableBox>
      </Card>

      <Card className="bg-brand-soft/40">
        <p className="text-base font-semibold text-brand-deep">行情同步说明</p>
        <p className="mt-1 text-sm text-muted">
          本页数据写入前端状态并持久化，移动端行情页读取同一份状态。保存后可打开 /m/market 查看变化。
        </p>
      </Card>
    </div>
  );
}
