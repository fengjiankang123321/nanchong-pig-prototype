"use client";

import { Card, SectionTitle } from "@/components/ui/card";
import { MOCK_DATA, useAppStore } from "@/lib/store";

/** 验收用测试页：把 Zustand 读取的 mock 数据打印出来 */
export default function TestPage() {
  const roleId = useAppStore((s) => s.currentRoleId);

  const sections = [
    { key: "roles", label: "角色", data: MOCK_DATA.roles },
    { key: "plans", label: "出栏计划", data: MOCK_DATA.plans },
    { key: "demands", label: "采购需求", data: MOCK_DATA.demands },
    { key: "orders", label: "订单", data: MOCK_DATA.orders },
    { key: "prices", label: "30 日行情", data: MOCK_DATA.prices },
    { key: "guides", label: "指导价", data: MOCK_DATA.guides },
    { key: "matchLogs", label: "撮合日志", data: MOCK_DATA.matchLogs },
    { key: "messages", label: "消息", data: MOCK_DATA.messages },
    { key: "wallet", label: "资金流水", data: MOCK_DATA.wallet },
    { key: "notices", label: "公告", data: MOCK_DATA.notices },
    { key: "tickets", label: "工单", data: MOCK_DATA.tickets },
    { key: "operationLogs", label: "操作日志", data: MOCK_DATA.operationLogs },
  ];

  return (
    <div className="space-y-4 p-4">
      <Card className="bg-brand-soft/50">
        <SectionTitle title="数据测试页" subtitle="Zustand store 读取 localStorage + mock JSON" />
        <p className="text-base text-ink">当前角色 ID：<span className="font-bold text-brand-deep">{roleId}</span></p>
        <p className="mt-1 text-sm text-muted">localStorage key：nanchong-pig-step1，切换角色后刷新页面仍保持。</p>
      </Card>

      {sections.map((section) => (
        <Card key={section.key}>
          <SectionTitle title={`${section.label}（${section.data.length} 条）`} />
          <pre className="max-h-64 overflow-auto rounded-xl bg-slate-900 p-3 text-xs leading-5 text-emerald-300">
{JSON.stringify(section.data, null, 2)}
          </pre>
        </Card>
      ))}
    </div>
  );
}
