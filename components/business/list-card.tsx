import { cn } from "@/lib/utils";

/** 列表卡片：标题、副标题、右侧内容、点击跳转 */
export function ListCard({
  title,
  subtitle,
  right,
  onClick,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={cn(
        "flex min-h-touch w-full items-center justify-between gap-3 rounded-card border border-line bg-white p-3 text-left shadow-sm",
        onClick && "transition-colors hover:border-brand",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="text-base font-semibold text-ink">{title}</div>
        {subtitle && <div className="mt-0.5 text-base text-muted">{subtitle}</div>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </Tag>
  );
}
