/**
 * 业务规则层：撮合打分、复磅结算、状态流转。
 * 集中放这里，页面只负责展示和调用，便于讲解与后续单测。
 */
import type { OrderStatus } from "@/lib/tokens";
import type { Demand, Order, Plan, Role } from "@/lib/types";

/** 本地时间文本，口径 Asia/Shanghai（浏览器本地时区） */
export function nowText(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** 今日日期 YYYY-MM-DD */
export function todayText(): string {
  return nowText().slice(0, 10);
}

/** 生成演示编号：前缀 + 日期 + 3 位序列 */
export function makeCode(prefix: string, seq: number): string {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${prefix}-${yy}${mm}${dd}-${String(seq).padStart(3, "0")}`;
}

/** 七步主流程名称 */
export const FLOW_STEPS = [
  "计划申报", "需求发布", "智能撮合", "成交确认", "履约交割", "结算开票", "评价归档",
] as const;

/** 订单状态对应当前步骤序号（StepBar 从 0 开始） */
export const STATUS_STEP: Record<OrderStatus, number> = {
  pending: 3,
  to_deliver: 4,
  delivering: 4,
  to_settle: 5,
  completed: 6,
  cancelled: 3,
  abnormal: 4,
};

/** 状态推进按钮文案，按角色区分视角 */
export function nextActionLabel(status: OrderStatus, roleId: string): string | null {
  const map: Record<OrderStatus, Record<string, string>> = {
    pending: { slaughter: "确认订单", buyer: "确认订单" },
    to_deliver: { farmer: "上传票证", broker: "上传票证", seller: "上传票证" },
    delivering: { farmer: "确认交割", broker: "确认交割", seller: "确认交割" },
    to_settle: { slaughter: "确认付款", buyer: "确认付款" },
    completed: { farmer: "评价归档", broker: "评价归档", slaughter: "评价归档" },
    cancelled: {},
    abnormal: {},
  };
  return map[status][roleId] ?? null;
}

/* ---------------- 六因子撮合 ---------------- */

export const MATCH_FACTOR_KEYS = [
  "区域半径", "体重匹配", "数量匹配", "价格交集", "履约信用", "历史合作",
] as const;

export type MatchFactorKey = (typeof MATCH_FACTOR_KEYS)[number];

/** 六因子权重，合计 1.0 */
export const MATCH_WEIGHTS: Record<MatchFactorKey, number> = {
  区域半径: 0.2,
  体重匹配: 0.2,
  数量匹配: 0.15,
  价格交集: 0.2,
  履约信用: 0.15,
  历史合作: 0.1,
};

/** 稳定散列：同一输入每次得到同一结果，演示可复现 */
function hash(text: string): number {
  let sum = 0;
  for (let i = 0; i < text.length; i += 1) sum += text.charCodeAt(i) * (i + 1);
  return Math.abs(sum);
}

/**
 * 加权总分。传入 weights 时按合计归一化，避免滑杆调整后合计不等于 1 造成失真；
 * 不传则使用默认六因子权重。
 */
export function weightedScore(
  factors: Record<string, number>,
  weights: Record<MatchFactorKey, number> = MATCH_WEIGHTS,
): number {
  const sum = MATCH_FACTOR_KEYS.reduce((acc, key) => acc + (weights[key] ?? 0), 0);
  if (sum <= 0) return 0;
  let total = 0;
  MATCH_FACTOR_KEYS.forEach((key) => {
    total += (factors[key] ?? 0) * ((weights[key] ?? 0) / sum);
  });
  return Math.round(total * 10) / 10;
}

/** 权重合计（百分比），用于后台滑杆合计显示 */
export function weightPercent(weights: Record<MatchFactorKey, number>): number {
  return Math.round(MATCH_FACTOR_KEYS.reduce((acc, key) => acc + (weights[key] ?? 0), 0) * 100);
}

export interface MatchCandidate {
  plan: Plan;
  factors: Record<string, number>;
  score: number;
  distanceKm: number;
  priceYuan: number;
  reason: string;
}

/** 由计划与需求计算六因子得分 */
function factorScores(plan: Plan, demand: Demand, seller: Role | undefined): Record<string, number> {
  const lo = Math.max(plan.weightMin, demand.weightMin);
  const hi = Math.min(plan.weightMax, demand.weightMax);
  const span = Math.max(plan.weightMax - plan.weightMin, demand.weightMax - demand.weightMin, 1);
  const weight = hi >= lo ? Math.round(((hi - lo) / span) * 100) : 40;

  const quantity = Math.round((Math.min(plan.quantity, demand.quantity) / Math.max(plan.quantity, demand.quantity)) * 100);

  const pLo = Math.max(plan.priceMin, demand.priceMin);
  const pHi = Math.min(plan.priceMax, demand.priceMax);
  const price = pHi >= pLo ? 88 + (hash(plan.id) % 10) : 52;

  const region = 80 + (hash(plan.sellerName) % 18);
  const credit = seller ? Math.min(100, seller.creditScore) : 80;
  const history = 60 + (hash(plan.id + demand.id) % 30);

  return {
    区域半径: Math.min(100, region),
    体重匹配: Math.min(100, weight),
    数量匹配: Math.min(100, quantity),
    价格交集: Math.min(100, price),
    履约信用: credit,
    历史合作: history,
  };
}

/** 成交价：价格区间交集取中值，无交集取卖方挂牌中值 */
function dealPrice(plan: Plan, demand: Demand): number {
  const lo = Math.max(plan.priceMin, demand.priceMin);
  const hi = Math.min(plan.priceMax, demand.priceMax);
  const mid = hi >= lo ? (lo + hi) / 2 : (plan.priceMin + plan.priceMax) / 2;
  return Math.round(mid * 100) / 100;
}

/** 一句推荐理由，取最高的三个因子拼装 */
function recommendReason(factors: Record<string, number>, distanceKm: number): string {
  const phrases: Record<MatchFactorKey, string> = {
    区域半径: `距离约 ${distanceKm}km`,
    体重匹配: factors["体重匹配"] >= 90 ? "体重完全吻合" : "体重区间接近",
    数量匹配: "数量需求匹配",
    价格交集: "价格区间重叠",
    履约信用: "履约信用良好",
    历史合作: "有历史合作",
  };
  return [...MATCH_FACTOR_KEYS]
    .sort((a, b) => factors[b] - factors[a])
    .slice(0, 3)
    .map((key) => phrases[key])
    .join("、");
}

/** 生成撮合候选：从在池计划里挑出匹配度最高的 3 个卖方 */
export function buildMatchCandidates(
  demand: Demand,
  plans: Plan[],
  roles: Role[],
  limit = 3,
  weights?: Record<MatchFactorKey, number>,
): MatchCandidate[] {
  const pool = plans.filter((p) => p.status === "in_pool");
  return pool
    .map((plan) => {
      const seller = roles.find((r) => r.id === plan.sellerId);
      const factors = factorScores(plan, demand, seller);
      return {
        plan,
        factors,
        score: weightedScore(factors, weights),
        distanceKm: 5 + (hash(plan.id + demand.id) % 28),
        priceYuan: dealPrice(plan, demand),
        reason: "",
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => ({ ...item, reason: recommendReason(item.factors, item.distanceKm) }));
}

/* ---------------- 复磅结算 ---------------- */

export interface SettlementResult {
  /** 是否在 ±2% 允差内 */
  inTolerance: boolean;
  /** 计价基准重量：允差内按合同量，超出按实测 */
  baseWeightKg: number;
  /** 扣杂后结算重量 */
  settleWeightKg: number;
  /** 结算金额 */
  amountYuan: number;
}

/**
 * 复磅结算：允差 ±2% 内按合同量计价，超出按实测计价，再扣杂。
 * 例：合同 24000kg，实测 23850kg，差 150kg 在 480kg 允差内，按 24000 计价。
 */
export function calcSettlement(
  contractKg: number,
  reweightKg: number,
  deductionKg: number,
  priceYuan: number,
): SettlementResult {
  const tolerance = contractKg * 0.02;
  const inTolerance = Math.abs(reweightKg - contractKg) <= tolerance;
  const baseWeightKg = inTolerance ? contractKg : reweightKg;
  const settleWeightKg = Math.max(0, Math.round((baseWeightKg - deductionKg) * 100) / 100);
  const amountYuan = Math.round(settleWeightKg * priceYuan * 100) / 100;
  return { inTolerance, baseWeightKg, settleWeightKg, amountYuan };
}

/** 由订单金额倒推的关键数字，供确认单卡片展示 */
export function orderWeightHint(order: Order): string {
  return order.priceMode === "区间" ? "区间价成交，单价取价格交集" : "一口价成交";
}
