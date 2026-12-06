/**
 * 设计 tokens：颜色、字号、间距、圆角、状态配色、单位口径。
 * 业务组件只引用这里的 token，不散落硬编码色值。
 */

export const orderStatusLabel = {
  pending: "待确认",
  to_deliver: "待交割",
  delivering: "交割中",
  to_settle: "待结算",
  completed: "已完成",
  cancelled: "已取消",
  abnormal: "异常",
} as const;

export type OrderStatus = keyof typeof orderStatusLabel;

/** 七状态配色，StatusTag 统一取用 */
export const statusTone: Record<OrderStatus, { bg: string; text: string; dot: string }> = {
  pending: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  to_deliver: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
  delivering: { bg: "bg-indigo-50", text: "text-indigo-700", dot: "bg-indigo-500" },
  to_settle: { bg: "bg-purple-50", text: "text-purple-700", dot: "bg-purple-500" },
  completed: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  cancelled: { bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" },
  abnormal: { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
};

export const roleLabel = {
  farmer: "养殖主体",
  slaughter: "屠宰企业",
  broker: "经纪人",
  operator: "平台运营方",
  regulator: "管理端用户",
} as const;

export type RoleKey = keyof typeof roleLabel;

/** 单位口径：金额元、重量 kg、时区 Asia/Shanghai */
export const UNIT = {
  money: "元",
  weight: "kg",
  timezone: "Asia/Shanghai",
} as const;

/** 触控尺寸下限：按钮 ≥44px，正文字号 ≥16px */
export const ACCESSIBILITY = {
  minButtonPx: 44,
  minFontPx: 16,
} as const;
