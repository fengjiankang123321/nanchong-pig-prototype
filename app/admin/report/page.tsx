"use client";

import { useMemo } from "react";
import { Download } from "lucide-react";
import { Card, SectionTitle } from "@/components/ui/card";
import { Pill, TableBox } from "@/components/business/admin-ui";
import { MoneyText } from "@/components/business/money-text";
import { BigButton } from "@/components/business/big-button";
import { useAppStore } from "@/lib/store";
import type { Order } from "@/lib/types";

interface MonthRow {
  month: string;
  orders: number;
  completed: number;
  amount: number;
  weightKg: number;
}

function aggregate(orders: Order[]): MonthRow[] {
  const map = new Map<string, MonthRow>();
  orders.forEach((o) => {
    const month = o.createdAt.slice(0, 7);
    const row = map.get(month) ?? { month, orders: 0, completed: 0, amount: 0, weightKg: 0 };
    row.orders += 1;
    if (o.status === "completed") {
      row.completed += 1;
      row.amount += o.settlement.amountYuan;
      row.weightKg += o.settlement.settleWeightKg;
    }
    map.set(month, row);
  });
  return Array.from(map.values()).sort((a, b) => b.month.localeCompare(a.month));
}

export default function ReportPage() {
  const orders = useAppStore((s) => s.orders);
  const showToast = useAppStore((s) => s.showToast);
  const rows = useMemo(() => aggregate(orders), [orders]);

  const exportCsv = () => {
    const header = ["月份", "订单数", "已完成数", "结算重量(kg)", "成交额(元)"];
    const lines = rows.map((r) => [r.month, r.orders, r.completed, r.weightKg.toFixed(2), r.amount.toFixed(2)].join(","));
    const csv = `\uFEFF${[header.join(","), ...lines].join("\r\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "南充生猪撮合平台-月度报表.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("CSV 已导出（含 BOM，Excel 直接打开不乱码）");
  };

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-ink">月度报表</h2>
            <p className="mt-0.5 text-sm text-muted">按订单创建月份汇总，金额单位元，重量单位 kg</p>
          </div>
          <div className="w-auto">
            <BigButton className="w-auto px-4" onClick={exportCsv}>
              <Download className="h-5 w-5" /> 导出 CSV
            </BigButton>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle title="月度汇总" subtitle={`共 ${rows.length} 个月份，数据取自订单状态`} />
        <TableBox>
          <thead className="border-b border-line bg-page text-muted">
            <tr>
              <th className="px-3 py-3 font-semibold">月份</th>
              <th className="px-3 py-3 font-semibold">订单数</th>
              <th className="px-3 py-3 font-semibold">已完成</th>
              <th className="px-3 py-3 font-semibold">结算重量</th>
              <th className="px-3 py-3 text-right font-semibold">成交额</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.month} className="border-b border-line last:border-0">
                <td className="px-3 py-3 font-semibold text-ink">{row.month}</td>
                <td className="px-3 py-3 tabular-nums text-ink">{row.orders}</td>
                <td className="px-3 py-3"><Pill tone="green">{row.completed}</Pill></td>
                <td className="px-3 py-3 tabular-nums text-muted">{row.weightKg.toFixed(2)} kg</td>
                <td className="px-3 py-3 text-right"><MoneyText value={row.amount} size="small" /></td>
              </tr>
            ))}
          </tbody>
        </TableBox>
      </Card>

      <Card className="bg-brand-soft/40">
        <p className="text-base font-semibold text-brand-deep">导出说明</p>
        <p className="mt-1 text-sm text-muted">
          CSV 文件头部带 UTF-8 BOM 标记，用 Excel 双击打开中文不乱码。内容为当前前端状态中的订单汇总。
        </p>
      </Card>
    </div>
  );
}
