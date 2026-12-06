"use client";

import { useMemo, useState } from "react";
import { Play, RotateCcw, Sparkles } from "lucide-react";
import { Card, SectionTitle } from "@/components/ui/card";
import { Pill, TableBox } from "@/components/business/admin-ui";
import { MatchScoreBar } from "@/components/business/match-score-bar";
import { BigButton } from "@/components/business/big-button";
import { EmptyState } from "@/components/business/empty-state";
import { MOCK_DATA, useAppStore } from "@/lib/store";
import { buildMatchCandidates, MATCH_FACTOR_KEYS, weightPercent, type MatchFactorKey } from "@/lib/domain";
import { cn } from "@/lib/utils";

export default function AdminMatchPage() {
  const demands = useAppStore((s) => s.demands);
  const plans = useAppStore((s) => s.plans);
  const weights = useAppStore((s) => s.weights);
  const setWeight = useAppStore((s) => s.setWeight);
  const resetWeights = useAppStore((s) => s.resetWeights);
  const showToast = useAppStore((s) => s.showToast);

  const [running, setRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [round, setRound] = useState(0);

  const demand = demands.find((d) => d.status === "matching") ?? demands[0];
  const candidates = useMemo(
    () => (demand ? buildMatchCandidates(demand, plans, MOCK_DATA.roles, 8, weights) : []),
    [demand, plans, weights, round],
  );
  const totalPercent = weightPercent(weights);

  const run = () => {
    setRunning(true);
    setHasRun(false);
    window.setTimeout(() => {
      setRunning(false);
      setHasRun(true);
      setRound((n) => n + 1);
      showToast("撮合计算完成，候选已按得分排序");
    }, 900);
  };

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-ink">撮合管理</h2>
            <p className="mt-0.5 text-sm text-muted">
              目标需求 {demand?.code ?? "无"} · 六因子权重可调，拖动后候选顺序实时重排
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { resetWeights(); showToast("权重已恢复默认"); }}
              className="flex min-h-touch items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold text-ink"
            >
              <RotateCcw className="h-4 w-4" /> 恢复默认
            </button>
            <div className="w-auto">
              <BigButton className="w-auto px-4" onClick={run} disabled={running}>
                {running ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> 计算中</> : <><Play className="h-5 w-5" /> 手动执行撮合</>}
              </BigButton>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <SectionTitle title="六因子权重" subtitle="单项 0-100，打分时按合计归一化" />
          <Pill tone={totalPercent === 100 ? "green" : "amber"}>合计 {totalPercent}%</Pill>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {MATCH_FACTOR_KEYS.map((key: MatchFactorKey) => (
            <div key={key} className="rounded-xl border border-line bg-page p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">{key}</span>
                <span className="text-sm font-bold tabular-nums text-brand-deep">{weights[key]}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={weights[key]}
                onChange={(e) => setWeight(key, Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-brand"
                aria-label={`${key}权重`}
              />
            </div>
          ))}
        </div>
        {totalPercent !== 100 && (
          <p className="mt-3 text-sm text-muted">当前合计为 {totalPercent}%，系统按归一化比例计算得分，排序不受影响。</p>
        )}
      </Card>

      <Card>
        <SectionTitle title="候选明细表" subtitle="六列分项得分与加权总分，按总分从高到低排列" />
        {running ? (
          <div className="flex h-40 flex-col items-center justify-center gap-3">
            <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand-soft border-t-brand" />
            <p className="text-base text-muted">正在按当前权重计算六因子得分…</p>
          </div>
        ) : !hasRun ? (
          <div className="flex h-40 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line">
            <Play className="h-8 w-8 text-muted" />
            <p className="text-base text-muted">点「手动执行撮合」生成候选结果</p>
          </div>
        ) : candidates.length === 0 ? (
          <EmptyState title="暂无在池计划可供撮合" description="请先在移动端申报并确认可售" />
        ) : (
          <div className="space-y-4">
            <TableBox>
              <thead className="border-b border-line bg-page text-muted">
                <tr>
                  <th className="px-3 py-3 font-semibold">卖方</th>
                  {MATCH_FACTOR_KEYS.map((k) => <th key={k} className="px-2 py-3 text-center font-semibold">{k}</th>)}
                  <th className="px-3 py-3 text-center font-semibold">总分</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((c, index) => (
                  <tr key={c.plan.id} className={cn("border-b border-line last:border-0", index === 0 && "bg-brand-soft/30")}>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        {index === 0 && <Sparkles className="h-4 w-4 text-amber-500" />}
                        <span className="font-semibold text-ink">{c.plan.sellerName}</span>
                      </div>
                      <p className="text-xs text-muted">{c.plan.breed} · {c.plan.quantity}头</p>
                    </td>
                    {MATCH_FACTOR_KEYS.map((k) => (
                      <td key={k} className="px-2 py-3 text-center tabular-nums text-ink">{c.factors[k]}</td>
                    ))}
                    <td className="px-3 py-3 text-center text-lg font-bold tabular-nums text-brand-deep">{c.score}</td>
                  </tr>
                ))}
              </tbody>
            </TableBox>

            <div className="grid gap-3 md:grid-cols-2">
              {candidates.slice(0, 3).map((c, index) => (
                <div key={c.plan.id} className="rounded-xl border border-line p-3">
                  <p className="mb-2 text-sm font-bold text-ink">第 {index + 1} 名 · {c.plan.sellerName}（{c.score} 分）</p>
                  <MatchScoreBar factors={c.factors} weights={weights} />
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
