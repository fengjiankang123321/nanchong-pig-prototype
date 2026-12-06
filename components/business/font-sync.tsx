"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";

/** 把大字模式状态同步到 html 根元素，驱动全局字号 */
export function FontSync() {
  const bigFont = useAppStore((s) => s.bigFont);
  useEffect(() => {
    document.documentElement.classList.toggle("big-font", bigFont);
  }, [bigFont]);
  return null;
}
