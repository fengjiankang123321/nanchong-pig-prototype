import type { Metadata } from "next";
import { FontSync } from "@/components/business/font-sync";
import { ToastHost } from "@/components/business/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "南充市生猪交易撮合平台（一期）· 原型",
  description: "需求评审与投标演示用原型，数据全部为本地 mock",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <FontSync />
        <ToastHost />
        {children}
      </body>
    </html>
  );
}
