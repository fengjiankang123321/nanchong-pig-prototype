"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { Card, SectionTitle } from "@/components/ui/card";
import { Pill, TableBox, Overlay, CertThumb } from "@/components/business/admin-ui";
import { useAppStore } from "@/lib/store";
import type { Role } from "@/lib/types";

export default function ReviewPage() {
  const roles = useAppStore((s) => s.roles);
  const auditRole = useAppStore((s) => s.auditRole);
  const toggleBlacklist = useAppStore((s) => s.toggleBlacklist);
  const showToast = useAppStore((s) => s.showToast);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = roles.find((r) => r.id === selectedId) ?? null;

  const doAudit = (role: Role, status: "已通过" | "已驳回") => {
    auditRole(role.id, status);
    showToast(`${role.name} 已${status}`);
    setSelectedId(null);
  };

  const doBlacklist = (role: Role) => {
    toggleBlacklist(role.id);
    showToast(role.blacklisted ? `${role.name} 已移出黑名单` : `${role.name} 已加入黑名单`);
  };

  return (
    <div className="space-y-5">
      <Card>
        <SectionTitle title="主体审核" subtitle="五类交易主体资质审核与黑名单管理，操作后列表即时变化" />
      </Card>

      <TableBox>
        <thead className="border-b border-line bg-page text-muted">
          <tr>
            <th className="px-4 py-3 font-semibold">主体名称</th>
            <th className="px-4 py-3 font-semibold">类型</th>
            <th className="px-4 py-3 font-semibold">规模/资质</th>
            <th className="px-4 py-3 font-semibold">信用分</th>
            <th className="px-4 py-3 font-semibold">审核状态</th>
            <th className="px-4 py-3 text-right font-semibold">操作</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr key={role.id} className="border-b border-line last:border-0">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-ink">{role.name}</span>
                  {role.blacklisted && <Pill tone="red">黑名单</Pill>}
                </div>
                <p className="text-xs text-muted">{role.region}</p>
              </td>
              <td className="px-4 py-3 text-muted">{role.subjectType}</td>
              <td className="px-4 py-3 text-muted">{role.tier}</td>
              <td className="px-4 py-3 tabular-nums text-ink">{role.creditScore}</td>
              <td className="px-4 py-3">
                <Pill tone={role.auditStatus === "已通过" ? "green" : role.auditStatus === "待审核" ? "amber" : "red"}>
                  {role.auditStatus}
                </Pill>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedId(role.id)}
                    className="flex min-h-touch items-center gap-1 rounded-lg border border-line px-2 text-sm font-semibold text-ink hover:border-brand"
                  >
                    <Eye className="h-4 w-4" /> 详情
                  </button>
                  {role.auditStatus === "待审核" && (
                    <>
                      <button
                        type="button"
                        onClick={() => doAudit(role, "已通过")}
                        className="min-h-touch rounded-lg bg-brand px-3 text-sm font-semibold text-white"
                      >
                        通过
                      </button>
                      <button
                        type="button"
                        onClick={() => doAudit(role, "已驳回")}
                        className="min-h-touch rounded-lg border border-line px-3 text-sm font-semibold text-muted"
                      >
                        驳回
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableBox>

      <Overlay
        open={selected !== null}
        onClose={() => setSelectedId(null)}
        title="主体资质详情"
        variant="drawer"
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-lg font-bold text-brand-deep">
                {selected.name.slice(0, 1)}
              </span>
              <div>
                <p className="text-lg font-bold text-ink">{selected.name}</p>
                <p className="text-sm text-muted">{selected.subjectType} · {selected.tier}</p>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-line p-4 text-sm">
              <p className="flex justify-between"><span className="text-muted">审核状态</span><Pill tone={selected.auditStatus === "已通过" ? "green" : selected.auditStatus === "待审核" ? "amber" : "red"}>{selected.auditStatus}</Pill></p>
              <p className="flex justify-between"><span className="text-muted">信用分</span><span className="font-semibold text-ink">{selected.creditScore}</span></p>
              <p className="flex justify-between"><span className="text-muted">联系电话</span><span className="font-semibold text-ink">{selected.phone}</span></p>
              <p className="flex justify-between"><span className="text-muted">所在区域</span><span className="font-semibold text-ink">{selected.region}</span></p>
              <p className="flex justify-between"><span className="text-muted">证照有效期</span><span className="font-semibold text-ink">{selected.certExpireDate}</span></p>
              <p className="flex justify-between"><span className="text-muted">黑名单</span><span className="font-semibold text-ink">{selected.blacklisted ? "是" : "否"}</span></p>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-ink">资质证照</p>
              <CertThumb name={selected.certName} />
            </div>

            <div className="space-y-2 border-t border-line pt-4">
              {selected.auditStatus === "待审核" && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => doAudit(selected, "已通过")}
                    className="min-h-touch rounded-xl bg-brand font-semibold text-white"
                  >
                    审核通过
                  </button>
                  <button
                    type="button"
                    onClick={() => doAudit(selected, "已驳回")}
                    className="min-h-touch rounded-xl border border-line font-semibold text-ink"
                  >
                    审核驳回
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => doBlacklist(selected)}
                className={`min-h-touch w-full rounded-xl font-semibold ${selected.blacklisted ? "border border-line text-ink" : "bg-red-50 text-red-700"}`}
              >
                {selected.blacklisted ? "移出黑名单" : "加入黑名单"}
              </button>
            </div>
          </div>
        )}
      </Overlay>
    </div>
  );
}
