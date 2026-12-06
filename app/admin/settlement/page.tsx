"use client";

import { Card, SectionTitle } from "@/components/ui/card";
import { Pill, TableBox } from "@/components/business/admin-ui";
import { MoneyText } from "@/components/business/money-text";
import { MOCK_DATA } from "@/lib/store";
import { todayText } from "@/lib/domain";

/** 计算距离到期日的剩余天数，负数表示逾期 */
function daysLeft(dueDate: string): number {
  const today = new Date(`${todayText()}T00:00:00`);
  const due = new Date(`${dueDate}T00:00:00`);
  return Math.round((due.getTime() - today.getTime()) / 86400000);
}

export default function SettlementPage() {
  const lines = MOCK_DATA.creditLines;
  const orders = MOCK_DATA.creditOrders;
  const statement = MOCK_DATA.statement;
  const totalLimit = lines.reduce((s, l) => s + l.limitYuan, 0);
  const totalUsed = lines.reduce((s, l) => s + l.usedYuan, 0);
  const remaining = totalLimit - totalUsed;

  return (
    <div className="space-y-5">
      <Card>
        <SectionTitle title="结算与账期" subtitle="授信额度、账期订单与对账单，演示数据取自本地 mock" />
      </Card>

      <div className="grid gap-3 md:grid-cols-3">
        <Card className="bg-brand-soft/40">
          <p className="text-sm text-muted">授信总额度</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-brand-deep">¥{totalLimit.toLocaleString("zh-CN")}</p>
          <p className="mt-1 text-xs text-muted">覆盖 {lines.length} 家账期主体</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">已用额度</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-money">¥{totalUsed.toLocaleString("zh-CN")}</p>
          <p className="mt-1 text-xs text-muted">占用率 {Math.round((totalUsed / totalLimit) * 100)}%</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">剩余可用</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-ink">¥{remaining.toLocaleString("zh-CN")}</p>
          <p className="mt-1 text-xs text-muted">账期上限 30 天</p>
        </Card>
      </div>

      <Card>
        <SectionTitle title="主体授信明细" subtitle="额度到账与占用情况" />
        <div className="space-y-2">
          {lines.map((line) => {
            const rate = Math.round((line.usedYuan / line.limitYuan) * 100);
            return (
              <div key={line.roleId} className="rounded-xl border border-line p-3">
                <div className="flex items-center justify-between">
                  <p className="text-base font-semibold text-ink">{line.name}</p>
                  <p className="text-sm text-muted">更新于 {line.updatedAt}</p>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-page">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${rate}%` }} />
                </div>
                <p className="mt-2 text-sm text-muted">
                  已用 ¥{line.usedYuan.toLocaleString("zh-CN")} / 额度 ¥{line.limitYuan.toLocaleString("zh-CN")}（{rate}%）
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <SectionTitle title="账期订单" subtitle="剩余天数按到期日计算，逾期订单红色标记" />
        <TableBox>
          <thead className="border-b border-line bg-page text-muted">
            <tr>
              <th className="px-3 py-3 font-semibold">订单号</th>
              <th className="px-3 py-3 font-semibold">交易对手</th>
              <th className="px-3 py-3 font-semibold">金额</th>
              <th className="px-3 py-3 font-semibold">账期</th>
              <th className="px-3 py-3 font-semibold">到期日</th>
              <th className="px-3 py-3 text-right font-semibold">状态</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const left = daysLeft(order.dueDate);
              const overdue = !order.settled && left < 0;
              return (
                <tr key={order.id} className={`border-b border-line last:border-0 ${overdue ? "bg-red-50" : ""}`}>
                  <td className="px-3 py-3 font-semibold text-ink">{order.orderCode}</td>
                  <td className="px-3 py-3 text-muted">{order.counterparty}</td>
                  <td className="px-3 py-3"><MoneyText value={order.amountYuan} size="small" /></td>
                  <td className="px-3 py-3 text-muted">{order.termDays} 天</td>
                  <td className="px-3 py-3 tabular-nums text-ink">{order.dueDate}</td>
                  <td className="px-3 py-3 text-right">
                    {order.settled ? (
                      <Pill tone="green">已结清</Pill>
                    ) : overdue ? (
                      <Pill tone="red">逾期 {Math.abs(left)} 天</Pill>
                    ) : (
                      <Pill tone="blue">剩余 {left} 天</Pill>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableBox>
      </Card>

      <Card>
        <SectionTitle title="对账单预览" subtitle={`账期：${statement.period}`} />
        <div className="grid gap-3 md:grid-cols-4">
          {[
            { label: "期初余额", value: statement.openingYuan, tone: "text-ink" },
            { label: "本期收入", value: statement.incomeYuan, tone: "text-money" },
            { label: "本期支出", value: statement.expenseYuan, tone: "text-ink" },
            { label: "期末余额", value: statement.closingYuan, tone: "text-brand-deep" },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-line bg-page p-4">
              <p className="text-sm text-muted">{item.label}</p>
              <p className={`mt-1 text-xl font-bold tabular-nums ${item.tone}`}>¥{item.value.toLocaleString("zh-CN")}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">期末余额 = 期初 {statement.openingYuan} + 收入 {statement.incomeYuan} − 支出 {statement.expenseYuan}</p>
      </Card>
    </div>
  );
}
