"use client";

import { Card, SectionTitle } from "@/components/ui/card";
import { StatusTag } from "@/components/business/status-tag";
import { MoneyText } from "@/components/business/money-text";
import { TableBox } from "@/components/business/admin-ui";
import { useAppStore } from "@/lib/store";

export default function AdminOrdersPage() {
  const orders = useAppStore((s) => s.orders);

  return (
    <div className="space-y-5">
      <Card>
        <SectionTitle title="订单管理" subtitle={`共 ${orders.length} 笔订单，七状态统一展示`} />
      </Card>

      <TableBox>
        <thead className="border-b border-line bg-page text-muted">
          <tr>
            <th className="px-3 py-3 font-semibold">订单号</th>
            <th className="px-3 py-3 font-semibold">买卖双方</th>
            <th className="px-3 py-3 font-semibold">品种/数量</th>
            <th className="px-3 py-3 font-semibold">成交价</th>
            <th className="px-3 py-3 font-semibold">金额</th>
            <th className="px-3 py-3 text-right font-semibold">状态</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-line last:border-0">
              <td className="px-3 py-3">
                <p className="font-semibold text-ink">{order.code}</p>
                <p className="text-xs text-muted">{order.createdAt}</p>
              </td>
              <td className="px-3 py-3 text-muted">{order.sellerName} → {order.buyerName}</td>
              <td className="px-3 py-3 text-muted">{order.breed} · {order.quantity} 头</td>
              <td className="px-3 py-3 tabular-nums text-ink">¥{order.priceYuan}/kg</td>
              <td className="px-3 py-3"><MoneyText value={order.amountYuan} size="small" /></td>
              <td className="px-3 py-3 text-right"><StatusTag status={order.status} /></td>
            </tr>
          ))}
        </tbody>
      </TableBox>
    </div>
  );
}
