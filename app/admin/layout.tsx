import { AdminShell } from "@/components/business/admin-shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell title="运营后台">{children}</AdminShell>;
}
