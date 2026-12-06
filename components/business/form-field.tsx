import { cn } from "@/lib/utils";

/** 表单字段：标签 + 控件 + 提示/错误，标签字号 ≥16px */
export function FormField({
  label,
  required,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="block text-base font-semibold text-ink">
        {label}
        {required && <span className="ml-1 text-money">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-base text-money">{error}</p>
      ) : hint ? (
        <p className="text-base text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
