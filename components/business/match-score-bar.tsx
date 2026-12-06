import { cn } from "@/lib/utils";
import { MATCH_FACTOR_KEYS, MATCH_WEIGHTS, type MatchFactorKey } from "@/lib/domain";

/** 六因子得分横条：每项一条进度条，标注权重与得分 */
export function MatchScoreBar({
  factors,
  weights,
}: {
  factors: Record<string, number>;
  weights?: Record<MatchFactorKey, number>;
}) {
  return (
    <div className="space-y-2">
      {MATCH_FACTOR_KEYS.map((key) => {
        const score = factors[key] ?? 0;
        const weight = weights ? (weights[key] ?? 0) / 100 : MATCH_WEIGHTS[key];
        return (
          <div key={key} className="flex items-center gap-2">
            <span className="w-28 shrink-0 text-base text-muted">{key}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-page">
              <div
                className={cn(
                  "h-full rounded-full",
                  score >= 90 ? "bg-brand" : score >= 75 ? "bg-emerald-400" : "bg-amber-400",
                )}
                style={{ width: `${score}%` }}
              />
            </div>
            <span className="w-10 shrink-0 text-right text-base font-semibold tabular-nums text-ink">{score}</span>
            <span className="w-12 shrink-0 text-right text-base text-muted">×{weight.toFixed(2)}</span>
          </div>
        );
      })}
    </div>
  );
}
