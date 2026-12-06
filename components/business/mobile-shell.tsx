"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { mobileTabsFor } from "@/lib/menus";
import { unreadCount, useAppStore, useCurrentRole } from "@/lib/store";
import { RoleSwitcher } from "@/components/business/role-switcher";

/** 移动端外壳：375–430px 居中、顶部标题栏、底部 4 tab */
export function MobileShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const role = useCurrentRole();
  const roleId = useAppStore((s) => s.currentRoleId);
  const tabs = mobileTabsFor(roleId);
  const messages = useAppStore((s) => s.messages);
  const unread = unreadCount(messages);
  const isHome = pathname === "/m" || pathname === "/m/home";

  return (
    <div className="m-shell min-h-screen bg-page">
      <div className="relative mx-auto flex min-h-screen w-full max-w-mobile flex-col bg-page shadow-[0_0_40px_rgba(0,0,0,0.06)]">
        <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between gap-2 border-b border-line bg-white px-3">
          <div className="flex min-w-0 items-center gap-2">
            {!isHome && (
              <Link href="/m" className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-page active:bg-brand-soft" aria-label="返回">
                <ArrowLeft className="h-5 w-5 text-ink" />
              </Link>
            )}
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-ink">{title}</h1>
              {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/m/messages" className="relative flex h-11 w-11 items-center justify-center rounded-xl hover:bg-page active:bg-brand-soft" aria-label="消息中心">
              <span className="text-xl" aria-hidden="true">🔔</span>
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-money px-1 text-base font-bold leading-none text-white">
                  {unread}
                </span>
              )}
            </Link>
            <RoleSwitcher />
          </div>
        </header>

        <main className="flex-1 safe-bottom">{children}</main>

        <nav className="fixed bottom-0 z-30 w-full max-w-mobile border-t border-line bg-white">
          <div className="grid grid-cols-4">
            {tabs.map((tab) => {
              const active = tab.href === "/m" ? pathname === "/m" : pathname.startsWith(tab.href);
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    "flex min-h-touch flex-col items-center justify-center gap-1 py-2 text-sm",
                    active ? "text-brand" : "text-muted",
                  )}
                >
                  <Icon className="h-6 w-6" strokeWidth={active ? 2.2 : 1.8} />
                  <span className="font-semibold">{tab.label}</span>
                </Link>
              );
            })}
          </div>
          <p className="pb-1 text-center text-base text-muted">
            当前角色：{role.name} · {role.subjectType}
          </p>
        </nav>
      </div>
    </div>
  );
}
