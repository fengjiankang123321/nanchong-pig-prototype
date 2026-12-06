import { Card, SectionTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/business/empty-state";

/** 路由占位页：显示标题、说明与后续步骤预告 */
export function PagePlaceholder({
  title,
  description,
  nextStep,
}: {
  title: string;
  description: string;
  nextStep: string;
}) {
  return (
    <div className="space-y-4 p-4">
      <Card>
        <SectionTitle title={title} subtitle="原型第 1 步：路由占位" />
        <p className="text-base leading-7 text-ink">该页将在后续步骤实现。</p>
        <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      </Card>
      <EmptyState title="功能开发中" description={nextStep} />
    </div>
  );
}
