"use client";

import { useState } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { Card, SectionTitle } from "@/components/ui/card";
import { TabStrip, type TabItem } from "@/components/business/tab-strip";
import { EmptyState } from "@/components/business/empty-state";
import { useAppStore } from "@/lib/store";
import type { GuidePrice } from "@/lib/types";

function TrendIcon({ trend }: { trend: GuidePrice["trend"] }) {
  if (trend === "up") return <TrendingUp className="h-5 w-5 text-money" />;
  if (trend === "down") return <TrendingDown className="h-5 w-5 text-brand" />;
  return <Minus className="h-5 w-5 text-muted" />;
}

const trendLabel: Record<GuidePrice["trend"], string> = { up: "上行", down: "下行", flat: "平稳" };

export default function MarketPage() {
  const [breed, setBreed] = useState("外三元");
  const guides = useAppStore((s) => s.guides);
  const allPrices = useAppStore((s) => s.prices);
  const prices = allPrices.filter((p) => p.breed === breed);
  const chartData = prices.map((p) => ({ date: p.date.slice(5), price: p.priceYuan }));
  const latest = prices[prices.length - 1]?.priceYuan ?? 0;
  const first = prices[0]?.priceYuan ?? 0;
  const diff = Math.round((latest - first) * 100) / 100;

  const breedTabs: TabItem[] = ["外三元", "内三元", "土杂"].map((b) => ({ key: b, label: b }));

  return (
    <div className="space-y-4 p-4">
      <div>
        <h2 className="text-xl font-bold text-ink">价格行情</h2>
        <p className="mt-0.5 text-sm text-muted">30 日走势、分品种指导价与价差</p>
      </div>

      <div>
        <SectionTitle title="指导价" subtitle="按品种与体重段，单位 元/kg" />
        <div className="space-y-3">
          {guides.map((g) => (
            <Card key={`${g.breed}-${g.weightBand}`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-base font-bold text-ink">{g.breed} · {g.weightBand}</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-money">
                    ¥{g.min.toFixed(1)} - {g.max.toFixed(1)}
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-page px-3 py-2">
                  <TrendIcon trend={g.trend} />
                  <span className="text-sm font-semibold text-ink">{trendLabel[g.trend]}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Card>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-base font-bold text-ink">{breed} · 30 日价格走势</p>
          <p className="text-sm text-muted">
            最新 <span className="font-bold text-money">¥{latest.toFixed(2)}</span>
            <span className={diff >= 0 ? "ml-1 text-money" : "ml-1 text-brand"}>
              {diff >= 0 ? "+" : ""}{diff.toFixed(2)}
            </span>
          </p>
        </div>
        <TabStrip items={breedTabs} active={breed} onChange={setBreed} />
        <div className="mt-3 h-56 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 16 }} interval={5} />
                <YAxis domain={["dataMin - 0.3", "dataMax + 0.3"]} tick={{ fontSize: 16 }} />
                <Tooltip formatter={(value) => [`¥${Number(value).toFixed(2)}`, "价格"]} />
                <Line type="monotone" dataKey="price" stroke="#15803d" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState title="该品种暂无行情数据" description="切换品种查看已有 30 日走势" />
          )}
        </div>
      </Card>

      <Card>
        <p className="mb-2 text-base font-bold text-ink">指导价差表</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-2 font-semibold">品种</th>
                <th className="py-2 font-semibold">体重段</th>
                <th className="py-2 text-right font-semibold">最低</th>
                <th className="py-2 text-right font-semibold">最高</th>
                <th className="py-2 text-right font-semibold">价差</th>
              </tr>
            </thead>
            <tbody>
              {guides.map((g) => (
                <tr key={`${g.breed}-${g.weightBand}`} className="border-b border-line last:border-0">
                  <td className="py-2.5 font-semibold text-ink">{g.breed}</td>
                  <td className="py-2.5 text-muted">{g.weightBand}</td>
                  <td className="py-2.5 text-right tabular-nums">¥{g.min.toFixed(1)}</td>
                  <td className="py-2.5 text-right tabular-nums">¥{g.max.toFixed(1)}</td>
                  <td className="py-2.5 text-right font-semibold tabular-nums text-money">¥{(g.max - g.min).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
