import { cn } from "@/lib/utils";
import { orderStatusLabel, statusTone, type OrderStatus } from "@/lib/tokens";
import type { Plan, Demand } from "@/lib/types";

export function StatusTag({ status, className }: { status: OrderStatus; className?: string }) {
  const tone = statusTone[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-base font-semibold",
        tone.bg,
        tone.text,
        className,
      )}
    >
      <span className={cn("h-2 w-2 rounded-full", tone.dot)} />
      {orderStatusLabel[status]}
    </span>
  );
}

const planMeta: Record<Plan["status"], { label: string; cls: string }> = {
  pending_review: { label: "待审核", cls: "bg-amber-50 text-amber-700" },
  in_pool: { label: "在池可售", cls: "bg-emerald-50 text-emerald-700" },
  matched: { label: "已匹配", cls: "bg-blue-50 text-blue-700" },
  completed: { label: "已完成", cls: "bg-slate-100 text-slate-600" },
  cancelled: { label: "已取消", cls: "bg-slate-100 text-slate-500" },
};

export function PlanStatusTag({ status }: { status: Plan["status"] }) {
  const meta = planMeta[status];
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-base font-semibold", meta.cls)}>
      {meta.label}
    </span>
  );
}

const demandMeta: Record<Demand["status"], { label: string; cls: string }> = {
  matching: { label: "撮合中", cls: "bg-amber-50 text-amber-700" },
  matched: { label: "已匹配", cls: "bg-blue-50 text-blue-700" },
  closed: { label: "已关闭", cls: "bg-slate-100 text-slate-500" },
};

export function DemandStatusTag({ status }: { status: Demand["status"] }) {
  const meta = demandMeta[status];
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-base font-semibold", meta.cls)}>
      {meta.label}
    </span>
  );
}
