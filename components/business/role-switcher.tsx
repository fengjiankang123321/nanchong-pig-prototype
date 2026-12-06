"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { roleLabel, type RoleKey } from "@/lib/tokens";
import { MOCK_DATA, useAppStore } from "@/lib/store";

/** 右上角角色切换浮层：5 个角色，点击即切换，外壳菜单随角色刷新 */
export function RoleSwitcher() {
  const currentRoleId = useAppStore((s) => s.currentRoleId);
  const setRole = useAppStore((s) => s.setRole);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const current = MOCK_DATA.roles.find((r) => r.id === currentRoleId) ?? MOCK_DATA.roles[0];

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-touch items-center gap-1.5 rounded-xl bg-brand-soft px-3 text-sm font-semibold text-brand-deep"
        aria-label="切换演示角色"
      >
        <span className="max-w-[96px] truncate">{current.name}</span>
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-line bg-white p-2 shadow-xl">
          <p className="px-2 py-1.5 text-sm font-bold text-muted">一键切换演示角色</p>
          {MOCK_DATA.roles.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => {
                setRole(role.id as RoleKey);
                setOpen(false);
              }}
              className={cn(
                "flex min-h-touch w-full items-center justify-between rounded-xl px-3 text-left",
                role.id === currentRoleId ? "bg-brand-soft" : "hover:bg-page",
              )}
            >
              <span>
                <span className="block text-base font-semibold text-ink">{role.name}</span>
                <span className="block text-xs text-muted">{roleLabel[role.id as RoleKey]}</span>
              </span>
              {role.id === currentRoleId && <span className="text-sm font-bold text-brand">当前</span>}
            </button>
          ))}
          <p className="mt-1 border-t border-line px-2 pt-2 text-xs text-muted">
            切换后可见菜单按角色刷新
          </p>
        </div>
      )}
    </div>
  );
}
