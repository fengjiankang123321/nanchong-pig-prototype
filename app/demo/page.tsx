import Link from "next/link";
import {
  ArrowRight, BarChart3, ClipboardList, Handshake, Play, ReceiptText, ShieldCheck,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/business/admin-ui";

const steps = [
  {
    no: "01",
    icon: ClipboardList,
    title: "痛点与四入口",
    target: "/m",
    targetLabel: "打开移动端首页",
    body: "现货交易依赖电话和微信群，价格、体重、票证、结算分散在多处。首页只保留我要卖猪、我要买猪、我的订单、价格行情四个入口。",
    tip: "讲法：先看首页，再点右上角确认当前角色为张建国。",
  },
  {
    no: "02",
    icon: ReceiptText,
    title: "出栏计划与确认可售",
    target: "/m/sell/new",
    targetLabel: "打开出栏计划申报",
    body: "按需求文件登记品种、体重段、数量、免疫检疫、装猪台、代办运输和价格区间。申报后到台账点确认可售，计划进入撮合池。",
    tip: "讲法：关键操作三步内完成，计划状态从待审核变为在池可售。",
  },
  {
    no: "03",
    icon: Handshake,
    title: "需求发布与六因子撮合",
    target: "/m/match",
    targetLabel: "打开撮合结果页",
    body: "采购方发布按日需求，系统按区域半径、体重、数量、价格交集、履约信用、历史合作六项加权排序，接受撮合即生成电子确认单。",
    tip: "讲法：切到李万福发需求，再回撮合页看候选分数变化。",
  },
  {
    no: "04",
    icon: ShieldCheck,
    title: "履约交割与结算",
    target: "/m/orders/O001",
    targetLabel: "打开已完成订单",
    body: "票证、耳标、车辆、复磅扣杂、结算开票串成一条链。已完成订单可讲金额计算，异常订单可讲工单处理，账期订单可讲到期提醒。",
    tip: "讲法：先看 O001 完整闭环，再点下方两条样本订单。",
    extra: [
      { href: "/m/orders/O003", label: "异常订单 O003", tone: "red" as const },
      { href: "/m/orders/O004", label: "账期临近 O004", tone: "amber" as const },
    ],
  },
  {
    no: "05",
    icon: BarChart3,
    title: "运营后台与复盘",
    target: "/admin",
    targetLabel: "打开运营看板",
    body: "后台集中展示六项指标、主体审核、撮合权重、价格指导、账期授信、工单公告与月度报表。前台操作后后台数据同步变化。",
    tip: "讲法：调撮合权重看排序变化，改指导价看行情同步，最后导出 CSV。",
  },
];

export default function DemoPage() {
  return (
    <main className="min-h-screen bg-page px-5 py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <Card className="bg-brand-soft/45">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Pill tone="green">南充市生猪交易撮合平台（一期）</Pill>
              <h1 className="mt-3 text-3xl font-bold text-brand-deep">五分钟演示导航</h1>
              <p className="mt-2 text-base text-ink">
                按顺序点开五张卡片即可完成讲解。所有数据均为本地 mock，截图可直接用于汇报 PPT。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/m"
                className="flex min-h-touch items-center gap-2 rounded-xl bg-brand px-4 text-base font-semibold text-white transition-all active:scale-[0.98] active:opacity-90"
              >
                <Play className="h-5 w-5" /> 开始演示
              </Link>
              <Link
                href="/admin"
                className="flex min-h-touch items-center gap-2 rounded-xl border border-line bg-white px-4 text-base font-semibold text-ink transition-all active:scale-[0.98] active:opacity-90"
              >
                <BarChart3 className="h-5 w-5" /> 直接看后台
              </Link>
            </div>
          </div>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <Card key={step.no} className="flex h-full flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand-deep">
                      <Icon className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-muted">步骤 {step.no}</p>
                      <h2 className="text-xl font-bold text-ink">{step.title}</h2>
                    </div>
                  </div>
                  <Pill tone="blue">≤ 3 步可达</Pill>
                </div>

                <p className="mt-4 text-base leading-7 text-muted">{step.body}</p>
                <p className="mt-3 rounded-xl bg-page p-3 text-base leading-6 text-ink">{step.tip}</p>

                {step.extra && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {step.extra.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex min-h-touch items-center rounded-lg border border-line px-3 text-base font-semibold text-ink transition-all active:scale-[0.98] active:opacity-90"
                      >
                        {item.label}
                        <Pill tone={item.tone}>可直接点开</Pill>
                      </Link>
                    ))}
                  </div>
                )}

                <Link
                  href={step.target}
                  className="mt-auto flex min-h-touch items-center justify-between gap-2 pt-4 text-base font-bold text-brand"
                >
                  {step.targetLabel}
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Card>
            );
          })}
        </div>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-base font-bold text-ink">需要重置现场数据？</p>
              <p className="mt-1 text-base text-muted">在移动端「我的」页面点恢复初始演示数据即可。</p>
            </div>
            <Link
              href="/m/profile"
              className="flex min-h-touch items-center gap-2 rounded-xl border border-line bg-white px-4 text-base font-semibold text-ink transition-all active:scale-[0.98] active:opacity-90"
            >
              前往我的 <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </Card>
      </div>
    </main>
  );
}
