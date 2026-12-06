"use client";

import { useState } from "react";
import { Card, SectionTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/business/form-field";
import { BigButton } from "@/components/business/big-button";
import { Pill, TableBox } from "@/components/business/admin-ui";
import { useAppStore } from "@/lib/store";

const TAGS = ["平台公告", "价格指导", "规则说明"];

export default function NoticePage() {
  const notices = useAppStore((s) => s.notices);
  const addNotice = useAppStore((s) => s.addNotice);
  const showToast = useAppStore((s) => s.showToast);
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState(TAGS[0]);
  const [content, setContent] = useState("");

  const submit = () => {
    if (!title.trim() || !content.trim()) {
      showToast("请填写公告标题与正文");
      return;
    }
    addNotice(title, tag, content);
    showToast("公告已发布，移动端公告页可见");
    setTitle("");
    setContent("");
    setTag(TAGS[0]);
  };

  return (
    <div className="space-y-5">
      <Card>
        <SectionTitle title="公告发布" subtitle="发布后移动端 /m/notice 公告页展示" />
        <div className="space-y-4">
          <FormField label="公告标题" required>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="如 关于优化撮合规则的公告" />
          </FormField>
          <FormField label="公告分类">
            <Select value={tag} onChange={(e) => setTag(e.target.value)}>
              {TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </FormField>
          <FormField label="公告正文" required hint="面向全部交易主体展示">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              placeholder="填写公告正文内容"
              className="flex w-full rounded-xl border border-line bg-white px-3 py-2 text-base text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </FormField>
          <BigButton onClick={submit}>发布公告</BigButton>
        </div>
      </Card>

      <Card>
        <SectionTitle title="已发布公告" subtitle={`共 ${notices.length} 条`} />
        <TableBox>
          <thead className="border-b border-line bg-page text-muted">
            <tr>
              <th className="px-3 py-3 font-semibold">标题</th>
              <th className="px-3 py-3 font-semibold">分类</th>
              <th className="px-3 py-3 font-semibold">发布日期</th>
              <th className="px-3 py-3 text-right font-semibold">正文摘要</th>
            </tr>
          </thead>
          <tbody>
            {notices.map((notice) => (
              <tr key={notice.id} className="border-b border-line last:border-0">
                <td className="px-3 py-3 font-semibold text-ink">{notice.title}</td>
                <td className="px-3 py-3"><Pill tone="blue">{notice.tag}</Pill></td>
                <td className="px-3 py-3 text-muted">{notice.date}</td>
                <td className="px-3 py-3 text-right text-muted">{notice.content.slice(0, 24)}…</td>
              </tr>
            ))}
          </tbody>
        </TableBox>
      </Card>
    </div>
  );
}
