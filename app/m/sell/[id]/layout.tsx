import plansData from "@/mock/plans.json";

/** 静态导出需要预知所有计划详情路径 */
export function generateStaticParams() {
  return plansData.map((plan) => ({ id: plan.id }));
}

export default function PlanDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}
