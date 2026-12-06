import { MobileShell } from "@/components/business/mobile-shell";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  return <MobileShell title="南充生猪撮合" subtitle="一期原型 · 演示">{children}</MobileShell>;
}
