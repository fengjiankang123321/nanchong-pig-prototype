"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { PagePlaceholder } from "@/components/business/page-placeholder";

function ComingContent() {
  const params = useSearchParams();
  const name = params.get("name") ?? "该模块";
  return (
    <PagePlaceholder
      title={name}
      description={`${name}为后台菜单占位项，路由与菜单入口已建好。`}
      nextStep="将在后续步骤实现具体功能"
    />
  );
}

export default function ComingPage() {
  return (
    <Suspense fallback={<PagePlaceholder title="加载中" description="正在载入页面" nextStep="" />}>
      <ComingContent />
    </Suspense>
  );
}
