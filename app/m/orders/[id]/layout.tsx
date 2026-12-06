import ordersData from "@/mock/orders.json";

/** 静态导出需要预知所有订单详情路径 */
export function generateStaticParams() {
  return ordersData.map((order) => ({ id: order.id }));
}

export default function OrderDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}
