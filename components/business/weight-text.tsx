import { cn } from "@/lib/utils";

/** 重量统一显示：kg、两位小数 */
export function WeightText({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <span className={cn("font-semibold tabular-nums text-ink", className)}>
      {value.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      <span className="ml-0.5 text-xs font-normal text-muted">kg</span>
    </span>
  );
}
