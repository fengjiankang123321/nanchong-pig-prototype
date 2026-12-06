"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { adminMenusFor } from "@/lib/menus";
import { useAppStore, useCurrentRole } from "@/lib/store";
import { RoleSwitcher } from "@/components/business/role-switcher";

/** 后台外壳：左侧 9 项菜单（按角色过滤）、顶部条 */
export function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const role = useCurrentRole();
  const roleId = useAppStore((s) => s.currentRoleId);
  const menus = adminMenusFor(roleId);

  return (
    <div className="min-h-screen bg-page md:flex">
      <aside className="w-full shrink-0 border-b border-line bg-white md:w-56 md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 border-b border-line px-4 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-lg text-white">豕</span>
          <div>
            <p className="text-base font-bold leading-tight text-brand-deep">南充生猪撮合</p>
            <p className="text-xs text-muted">运营后台 · 一期原型</p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-1 p-2 md:flex-col">
          {menus.map((item) => {
            const active = item.href.split("?")[0] === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href.split("?")[0]);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-touch flex-1 items-center gap-2 rounded-xl px-3 text-sm font-semibold md:flex-none",
                  active ? "bg-brand-soft text-brand-deep" : "text-ink hover:bg-page",
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <p className="hidden px-4 pb-4 text-xs text-muted md:block">可见菜单：{menus.length} 项 · 按角色刷新</p>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between border-b border-line bg-white px-5">
          <div>
            <h1 className="text-lg font-bold text-ink">{title}</h1>
            <p className="text-xs text-muted">南充市生猪交易撮合平台（一期）</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:inline">{role.name} · {role.subjectType}</span>
            <RoleSwitcher />
          </div>
        </header>
        <main className="p-5">{children}</main>
      </div>
    </div>
  );
}
