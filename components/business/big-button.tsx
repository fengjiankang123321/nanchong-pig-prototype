"use client";

import { Button, type ButtonProps } from "@/components/ui/button";

/** 主操作大按钮：高度至少 44px，移动端主操作统一用它 */
export function BigButton(props: ButtonProps) {
  return <Button size="lg" full {...props} />;
}
