import { cn } from "@/lib/utils";
import { orderStatusLabel, statusTone, type OrderStatus } from "@/lib/tokens";

export function StatusTag({ status, className }: { status: OrderStatus; className?: string }) {
  const tone = statusTone[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold",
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
