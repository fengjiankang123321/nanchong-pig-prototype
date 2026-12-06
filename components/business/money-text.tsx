import { cn } from "@/lib/utils";

/** 金额统一显示：元、两位小数、红色强调（沿用国内习惯） */
export function MoneyText({
  value,
  suffix = "元",
  size = "default",
  className,
}: {
  value: number;
  suffix?: string;
  size?: "default" | "large" | "small";
  className?: string;
}) {
  const sizeClass = size === "large" ? "text-3xl" : size === "small" ? "text-base" : "text-xl";
  return (
    <span className={cn("font-bold tabular-nums text-money", sizeClass, className)}>
      ¥{value.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      {suffix && <span className="ml-0.5 text-xs font-normal text-muted">{suffix}</span>}
    </span>
  );
}
