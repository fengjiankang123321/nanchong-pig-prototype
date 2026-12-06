"use client";

import { useState } from "react";
import { Card, SectionTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BigButton } from "@/components/business/big-button";
import { Pill, TableBox, Overlay } from "@/components/business/admin-ui";
import { FormField } from "@/components/business/form-field";
import { useAppStore } from "@/lib/store";
import type { Ticket } from "@/lib/types";

export default function TicketsPage() {
  const tickets = useAppStore((s) => s.tickets);
  const processTicket = useAppStore((s) => s.processTicket);
  const archiveTicket = useAppStore((s) => s.archiveTicket);
  const showToast = useAppStore((s) => s.showToast);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const active = tickets.find((t) => t.id === activeId) ?? null;

  const openProcess = (ticket: Ticket) => {
    setActiveId(ticket.id);
    setNote(ticket.handleNote);
  };

  const submit = () => {
    if (!active) return;
    if (!note.trim()) {
      showToast("请填写处理意见");
      return;
    }
    processTicket(active.id, note);
    showToast("工单已标记为处理中");
    setActiveId(null);
  };

  const archive = (ticket: Ticket) => {
    archiveTicket(ticket.id);
    showToast("工单已归档");
  };

  const toneOf = (status: Ticket["status"]) =>
    status === "待处理" ? "amber" : status === "处理中" ? "blue" : "green";

  return (
    <div className="space-y-5">
      <Card>
        <SectionTitle title="纠纷工单" subtitle="待处理工单登记、处理意见录入与归档" />
      </Card>

      <TableBox>
        <thead className="border-b border-line bg-page text-muted">
          <tr>
            <th className="px-3 py-3 font-semibold">工单编号</th>
            <th className="px-3 py-3 font-semibold">关联订单</th>
            <th className="px-3 py-3 font-semibold">事由</th>
            <th className="px-3 py-3 font-semibold">创建时间</th>
            <th className="px-3 py-3 font-semibold">状态</th>
            <th className="px-3 py-3 text-right font-semibold">操作</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="border-b border-line last:border-0">
              <td className="px-3 py-3 font-semibold text-ink">{ticket.id}</td>
              <td className="px-3 py-3 text-muted">{ticket.orderCode}</td>
              <td className="px-3 py-3 text-ink">{ticket.subject}</td>
              <td className="px-3 py-3 text-muted">{ticket.createdAt}</td>
              <td className="px-3 py-3"><Pill tone={toneOf(ticket.status)}>{ticket.status}</Pill></td>
              <td className="px-3 py-3">
                <div className="flex items-center justify-end gap-2">
                  {ticket.status === "待处理" && (
                    <button
                      type="button"
                      onClick={() => openProcess(ticket)}
                      className="min-h-touch rounded-lg bg-brand px-3 text-sm font-semibold text-white"
                    >
                      处理
                    </button>
                  )}
                  {ticket.status === "处理中" && (
                    <>
                      <button
                        type="button"
                        onClick={() => openProcess(ticket)}
                        className="min-h-touch rounded-lg border border-line px-3 text-sm font-semibold text-ink"
                      >
                        补充意见
                      </button>
                      <button
                        type="button"
                        onClick={() => archive(ticket)}
                        className="min-h-touch rounded-lg bg-brand-soft px-3 text-sm font-semibold text-brand-deep"
                      >
                        归档
                      </button>
                    </>
                  )}
                  {ticket.status === "已归档" && <span className="text-sm text-muted">已完成</span>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableBox>

      <Overlay open={active !== null} onClose={() => setActiveId(null)} title="工单处理" variant="modal">
        {active && (
          <div className="space-y-4">
            <div className="rounded-xl bg-page p-3">
              <p className="text-sm font-semibold text-ink">{active.subject}</p>
              <p className="mt-1 text-sm text-muted">关联订单 {active.orderCode} · {active.createdAt}</p>
            </div>
            <FormField label="处理意见" required hint="填写核实过程与处理结果，归档后不可撤回">
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="如 已联系双方核实磅差，按合同量结算" />
            </FormField>
            <BigButton onClick={submit}>保存处理意见</BigButton>
          </div>
        )}
      </Overlay>
    </div>
  );
}
