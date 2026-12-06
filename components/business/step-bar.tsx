import { cn } from "@/lib/utils";

/** 步骤条：七步主流程可视化 */
export function StepBar({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {steps.map((step, index) => {
        const reached = index <= current;
        return (
          <div key={step} className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full text-base font-bold",
                  reached ? "bg-brand text-white" : "bg-page text-muted",
                )}
              >
                {index + 1}
              </span>
              <span className={cn("text-base", reached ? "font-semibold text-brand-deep" : "text-muted")}>
                {step}
              </span>
            </div>
            {index < steps.length - 1 && (
              <span className={cn("h-px w-4", reached ? "bg-brand" : "bg-line")} />
            )}
          </div>
        );
      })}
    </div>
  );
}
