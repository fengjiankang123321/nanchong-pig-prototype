"use client";

import Link from "next/link";
import { Card, SectionTitle } from "@/components/ui/card";
import { BadgeCheck, Presentation, Type } from "lucide-react";
import { MOCK_DATA, useAppStore, useCurrentRole } from "@/lib/store";
import { roleLabel } from "@/lib/tokens";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const role = useCurrentRole();
  const bigFont = useAppStore((s) => s.bigFont);
  const toggleBigFont = useAppStore((s) => s.toggleBigFont);
  const resetDemo = useAppStore((s) => s.resetDemo);

  return (
    <div className="space-y-4 p-4">
      <Card>
        <SectionTitle title="主体信息" subtitle="当前演示角色" />
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-2xl font-bold text-white">
            {role.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="text-xl font-bold text-ink">{role.name}</p>
            <p className="text-sm text-muted">{role.phone} · {role.region}</p>
            <p className="mt-1 text-sm text-muted">{roleLabel[role.id]} · {role.tier}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 text-sm">
          <p className="text-muted">履约信用分 <span className="font-bold text-ink">{role.creditScore}</span></p>
          <p className="text-muted">证照到期 <span className="font-bold text-ink">{role.certExpireDate}</span></p>
          <p className="col-span-2 flex items-center gap-1 text-muted">
            <BadgeCheck className="h-4 w-4 text-brand" /> {role.certName}
          </p>
        </div>
      </Card>

      <Card>
        <SectionTitle title="体验设置" />
        <button
          type="button"
          onClick={toggleBigFont}
          className="flex min-h-touch w-full items-center justify-between rounded-xl border border-line px-3 text-base font-semibold text-ink"
        >
          <span className="flex items-center gap-2"><Type className="h-5 w-5 text-brand" />大字模式</span>
          <span className={cn(bigFont ? "text-brand" : "text-muted")}>{bigFont ? "已开启" : "已关闭"}</span>
        </button>
        <p className="mt-2 text-xs text-muted">开启后全站字号放大，方便现场演示阅读。</p>
        <Link
          href="/demo"
          className="mt-3 flex min-h-touch w-full items-center justify-between rounded-xl border border-line bg-white px-3 text-base font-semibold text-ink"
        >
          <span className="flex items-center gap-2"><Presentation className="h-5 w-5 text-brand" />演示导航页</span>
          <span className="text-muted">5 步讲解 →</span>
        </Link>
      </Card>

      <button
        type="button"
        onClick={() => {
          if (window.confirm("确定恢复初始演示数据吗？计划、需求、订单、消息与角色全部重置。")) {
            resetDemo();
            window.alert("已恢复初始演示数据");
          }
        }}
        className="min-h-touch w-full rounded-xl border border-line bg-white text-base font-semibold text-ink"
      >
        恢复初始演示数据
      </button>
      <p className="pb-2 text-center text-xs text-muted">
        原型第 4 步 · localStorage key：nanchong-pig-step2
      </p>
    </div>
  );
}
