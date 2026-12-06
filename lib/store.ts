"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { RoleKey } from "@/lib/tokens";
import type {
  Role, Plan, Demand, Order, PricePoint, GuidePrice, MatchLog,
  Message, WalletFlow, Notice, Ticket, OperationLog, Delivery,
  CreditLine, CreditOrder, Statement,
} from "@/lib/types";
import { calcSettlement, makeCode, nowText, type MatchFactorKey } from "@/lib/domain";

import rolesData from "@/mock/roles.json";
import plansData from "@/mock/plans.json";
import demandsData from "@/mock/demands.json";
import ordersData from "@/mock/orders.json";
import pricesData from "@/mock/prices.json";
import guidesData from "@/mock/guides.json";
import matchLogsData from "@/mock/matchLogs.json";
import messagesData from "@/mock/messages.json";
import walletData from "@/mock/wallet.json";
import noticesData from "@/mock/notices.json";
import ticketsData from "@/mock/tickets.json";
import operationLogsData from "@/mock/operationLogs.json";
import creditsData from "@/mock/credits.json";

/** 初始 mock 数据集中管理，供数据测试页与重置使用 */
export const MOCK_DATA = {
  roles: rolesData as Role[],
  plans: plansData as Plan[],
  demands: demandsData as Demand[],
  orders: ordersData as Order[],
  prices: pricesData as PricePoint[],
  guides: guidesData as GuidePrice[],
  matchLogs: matchLogsData as MatchLog[],
  messages: messagesData as Message[],
  wallet: walletData as WalletFlow[],
  notices: noticesData as Notice[],
  tickets: ticketsData as Ticket[],
  operationLogs: operationLogsData as OperationLog[],
  creditLines: creditsData.lines as CreditLine[],
  creditOrders: creditsData.orders as CreditOrder[],
  statement: creditsData.statement as Statement,
};

/** 初始撮合权重（百分比整数，合计 100） */
export const DEFAULT_WEIGHTS: Record<MatchFactorKey, number> = {
  区域半径: 20, 体重匹配: 20, 数量匹配: 15, 价格交集: 20, 履约信用: 15, 历史合作: 10,
};

/** 深拷贝，避免把 mock 常量直接放进可变 state */
function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export interface PlanInput {
  breed: string;
  quantity: number;
  weightMin: number;
  weightMax: number;
  priceMin: number;
  priceMax: number;
  immune: string;
  loading: string;
  transport: string;
  outDate: string;
  priceRange: "区间价" | "一口价";
}

export interface DemandInput {
  breed: string;
  weightMin: number;
  weightMax: number;
  quantity: number;
  priceMin: number;
  priceMax: number;
  location: string;
  paymentTerm: "现结" | "账期";
  arriveBy: string;
  cycle: "按日" | "按周";
}

export interface DeliveryInput {
  quarantineCert: string;
  testReport: string;
  earTag: string;
  vehicleNo: string;
  carrier: string;
}

export interface ReweightInput {
  reweightKg: number;
  deductionKg: number;
}

export type AdvanceAction = "confirm" | "uploadDelivery" | "reweight" | "confirmDelivery" | "pay" | "rate";

export interface AdvancePayload {
  delivery?: DeliveryInput;
  reweight?: ReweightInput;
  rating?: number;
}

export interface ToastState {
  id: number;
  message: string;
}

interface AppState {
  currentRoleId: RoleKey;
  bigFont: boolean;
  plans: Plan[];
  demands: Demand[];
  orders: Order[];
  messages: Message[];
  wallet: WalletFlow[];
  matchLogs: MatchLog[];
  toast: ToastState | null;

  /** 第 3 步：后台可写状态 */
  roles: Role[];
  guides: GuidePrice[];
  prices: PricePoint[];
  tickets: Ticket[];
  notices: Notice[];
  operationLogs: OperationLog[];
  weights: Record<MatchFactorKey, number>;

  setRole: (id: RoleKey) => void;
  toggleBigFont: () => void;
  resetDemo: () => void;
  showToast: (message: string) => void;
  clearToast: () => void;

  addPlan: (input: PlanInput) => string;
  confirmSale: (id: string) => void;
  withdrawPlan: (id: string) => void;
  addDemand: (input: DemandInput) => string;
  closeDemand: (id: string) => void;
  acceptMatch: (planId: string, demandId: string, priceYuan: number) => string;
  advanceOrder: (id: string, action: AdvanceAction, payload?: AdvancePayload) => void;
  markMessageRead: (id: string) => void;
  markAllMessagesRead: () => void;

  /** 主体审核 */
  auditRole: (id: string, status: "已通过" | "已驳回") => void;
  toggleBlacklist: (id: string) => void;
  /** 撮合权重 */
  setWeight: (key: MatchFactorKey, value: number) => void;
  resetWeights: () => void;
  /** 价格录入 */
  updateGuide: (breed: string, weightBand: string, patch: Partial<Pick<GuidePrice, "min" | "max" | "trend">>) => void;
  updatePrice: (date: string, priceYuan: number) => void;
  /** 工单 */
  processTicket: (id: string, note: string) => void;
  archiveTicket: (id: string) => void;
  /** 公告 */
  addNotice: (title: string, tag: string, content: string) => void;
}

const now = () => nowText();
const newId = (prefix: string) => `${prefix}${Date.now().toString(36).toUpperCase()}`;

/** 第 4 步演示样本：老版本 localStorage 升级时按 id 补齐，不覆盖用户已有操作 */
const DEMO_ORDER_IDS = ["O001", "O003", "O004"];
const DEMO_TICKET_IDS = ["T003"];
const DEMO_MESSAGE_IDS = ["MSG006", "MSG007"];

function withDemoRecords(old: Partial<AppState>): AppState {
  const orders = old.orders ?? clone(MOCK_DATA.orders);
  const tickets = old.tickets ?? clone(MOCK_DATA.tickets);
  const messages = old.messages ?? clone(MOCK_DATA.messages);
  const orderIds = new Set(orders.map((o) => o.id));
  const ticketIds = new Set(tickets.map((t) => t.id));
  const messageIds = new Set(messages.map((m) => m.id));
  return {
    ...old,
    orders: [
      ...MOCK_DATA.orders.filter((o) => DEMO_ORDER_IDS.includes(o.id) && !orderIds.has(o.id)),
      ...orders,
    ],
    tickets: [
      ...MOCK_DATA.tickets.filter((t) => DEMO_TICKET_IDS.includes(t.id) && !ticketIds.has(t.id)),
      ...tickets,
    ],
    messages: [
      ...MOCK_DATA.messages.filter((m) => DEMO_MESSAGE_IDS.includes(m.id) && !messageIds.has(m.id)),
      ...messages,
    ],
    roles: old.roles ?? clone(MOCK_DATA.roles),
    guides: old.guides ?? clone(MOCK_DATA.guides),
    prices: old.prices ?? clone(MOCK_DATA.prices),
    notices: old.notices ?? clone(MOCK_DATA.notices),
    weights: old.weights ?? { ...DEFAULT_WEIGHTS },
    operationLogs: old.operationLogs ?? clone(MOCK_DATA.operationLogs),
  } as AppState;
}

function appendMessage(list: Message[], type: string, title: string, content: string): Message[] {
  return [{ id: newId("MSG"), type, title, content, read: false, createdAt: now() }, ...list];
}

function appendTimeline(order: Order, status: Order["status"], label: string, operator: string): Order["timeline"] {
  return [...order.timeline, { status, label, time: now(), operator }];
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentRoleId: "farmer",
      bigFont: false,
      plans: clone(MOCK_DATA.plans),
      demands: clone(MOCK_DATA.demands),
      orders: clone(MOCK_DATA.orders),
      messages: clone(MOCK_DATA.messages),
      wallet: clone(MOCK_DATA.wallet),
      matchLogs: clone(MOCK_DATA.matchLogs),
      toast: null,
      roles: clone(MOCK_DATA.roles),
      guides: clone(MOCK_DATA.guides),
      prices: clone(MOCK_DATA.prices),
      tickets: clone(MOCK_DATA.tickets),
      notices: clone(MOCK_DATA.notices),
      operationLogs: clone(MOCK_DATA.operationLogs),
      weights: { ...DEFAULT_WEIGHTS },

      setRole: (id) => set({ currentRoleId: id }),
      toggleBigFont: () => set((s) => ({ bigFont: !s.bigFont })),
      resetDemo: () =>
        set({
          currentRoleId: "farmer",
          bigFont: false,
          plans: clone(MOCK_DATA.plans),
          demands: clone(MOCK_DATA.demands),
          orders: clone(MOCK_DATA.orders),
          messages: clone(MOCK_DATA.messages),
          wallet: clone(MOCK_DATA.wallet),
          matchLogs: clone(MOCK_DATA.matchLogs),
          toast: null,
          roles: clone(MOCK_DATA.roles),
          guides: clone(MOCK_DATA.guides),
          prices: clone(MOCK_DATA.prices),
          tickets: clone(MOCK_DATA.tickets),
          notices: clone(MOCK_DATA.notices),
          operationLogs: clone(MOCK_DATA.operationLogs),
          weights: { ...DEFAULT_WEIGHTS },
        }),
      showToast: (message) => set({ toast: { id: Date.now(), message } }),
      clearToast: () => set({ toast: null }),

      addPlan: (input) => {
        const state = get();
        const role = MOCK_DATA.roles.find((r) => r.id === state.currentRoleId) ?? MOCK_DATA.roles[0];
        const id = newId("P");
        const plan: Plan = {
          id,
          code: makeCode("NC-PLAN", state.plans.length + 1),
          sellerId: role.id,
          sellerName: role.name,
          ...input,
          status: "pending_review",
          createdAt: now(),
        };
        set((s) => ({
          plans: [plan, ...s.plans],
          messages: appendMessage(s.messages, "计划申报", "出栏计划已提交", `${plan.code} 已提交，等待审核后确认可售。`),
        }));
        return id;
      },

      confirmSale: (id) => {
        const plan = get().plans.find((p) => p.id === id);
        if (!plan || plan.status !== "pending_review") return;
        set((s) => ({
          plans: s.plans.map((p) => (p.id === id ? { ...p, status: "in_pool" } : p)),
          messages: appendMessage(s.messages, "计划申报", "已确认可售", `${plan.code} 已进入撮合池，等待采购需求匹配。`),
        }));
      },

      withdrawPlan: (id) => {
        set((s) => ({
          plans: s.plans.map((p) => (p.id === id && p.status !== "matched" ? { ...p, status: "cancelled" } : p)),
        }));
      },

      addDemand: (input) => {
        const state = get();
        const role = MOCK_DATA.roles.find((r) => r.id === state.currentRoleId) ?? MOCK_DATA.roles[0];
        const id = newId("D");
        const demand: Demand = {
          id,
          code: makeCode("NC-REQ", state.demands.length + 1),
          buyerId: role.id,
          buyerName: role.name,
          ...input,
          status: "matching",
          createdAt: now(),
        };
        set((s) => ({
          demands: [demand, ...s.demands],
          messages: appendMessage(s.messages, "撮合结果", "采购需求已发布", `${demand.code} 已进入智能撮合池。`),
        }));
        return id;
      },

      closeDemand: (id) => {
        set((s) => ({
          demands: s.demands.map((d) => (d.id === id ? { ...d, status: "closed" } : d)),
        }));
      },

      acceptMatch: (planId, demandId, priceYuan) => {
        const state = get();
        const plan = state.plans.find((p) => p.id === planId);
        const demand = state.demands.find((d) => d.id === demandId);
        if (!plan || !demand) return "";

        const id = newId("O");
        const totalKg = Math.round(plan.quantity * ((plan.weightMin + plan.weightMax) / 2));
        const amountYuan = Math.round(totalKg * priceYuan * 100) / 100;
        const order: Order = {
          id,
          code: makeCode("NC-TRADE", state.orders.length + 1),
          planId: plan.id,
          demandId: demand.id,
          sellerId: plan.sellerId,
          sellerName: plan.sellerName,
          buyerId: demand.buyerId,
          buyerName: demand.buyerName,
          breed: plan.breed,
          quantity: plan.quantity,
          totalKg,
          priceYuan,
          priceMode: plan.priceRange === "一口价" ? "固定" : "区间",
          amountYuan,
          location: demand.location,
          deliverDate: demand.arriveBy,
          paymentTerm: demand.paymentTerm,
          status: "pending",
          delivery: {
            quarantineCert: "", testReport: "", earTag: "", vehicleNo: "", carrier: "",
            reweightKg: null, deductionKg: 0, qualityResult: "",
          },
          settlement: { statementNo: "", settleWeightKg: 0, amountYuan: 0, invoiceType: "", paymentTerm: demand.paymentTerm },
          timeline: [{ status: "pending", label: "待确认", time: now(), operator: "系统" }],
          ratingDone: false,
          createdAt: now(),
        };
        const log: MatchLog = {
          id: newId("M"),
          code: makeCode("NC-MATCH", state.matchLogs.length + 1),
          planCode: plan.code,
          demandCode: demand.code,
          sellerName: plan.sellerName,
          buyerName: demand.buyerName,
          factors: {},
          score: 0,
          priceYuan,
          result: "接受撮合",
          createdAt: now(),
        };
        set((s) => ({
          orders: [order, ...s.orders],
          plans: s.plans.map((p) => (p.id === planId ? { ...p, status: "matched" } : p)),
          demands: s.demands.map((d) => (d.id === demandId ? { ...d, status: "matched" } : d)),
          matchLogs: [log, ...s.matchLogs],
          messages: appendMessage(s.messages, "撮合结果", "撮合成功，已生成订单", `${order.code} 等待买方确认。`),
        }));
        return id;
      },

      advanceOrder: (id, action, payload) => {
        const order = get().orders.find((o) => o.id === id);
        if (!order) return;

        if (action === "confirm" && order.status === "pending") {
          set((s) => ({
            orders: s.orders.map((o) =>
              o.id === id ? { ...o, status: "to_deliver", timeline: appendTimeline(o, "to_deliver", "待交割", o.buyerName) } : o),
            messages: appendMessage(s.messages, "订单通知", "订单已确认", `${order.code} 已确认，请安排交割票证。`),
          }));
          return;
        }

        if (action === "uploadDelivery" && payload?.delivery && order.status === "to_deliver") {
          const delivery: Delivery = { ...order.delivery, ...payload.delivery };
          set((s) => ({
            orders: s.orders.map((o) =>
              o.id === id ? { ...o, status: "delivering", delivery, timeline: appendTimeline(o, "delivering", "交割中", o.sellerName) } : o),
            messages: appendMessage(s.messages, "交割提醒", "票证已上传", `${order.code} 票证与承运信息已提交。`),
          }));
          return;
        }

        if (action === "reweight" && payload?.reweight) {
          const delivery: Delivery = { ...order.delivery, ...payload.reweight, qualityResult: "复磅已录入" };
          set((s) => ({
            orders: s.orders.map((o) => (o.id === id ? { ...o, delivery } : o)),
          }));
          return;
        }

        if (action === "confirmDelivery" && order.status === "delivering") {
          set((s) => ({
            orders: s.orders.map((o) =>
              o.id === id ? { ...o, status: "to_settle", timeline: appendTimeline(o, "to_settle", "待结算", "平台运营专员") } : o),
            messages: appendMessage(s.messages, "结算通知", "交割完成，待结算", `${order.code} 复磅确认完成，请办理结算。`),
          }));
          return;
        }

        if (action === "pay" && order.status === "to_settle") {
          const reweightKg = order.delivery.reweightKg ?? order.totalKg;
          const result = calcSettlement(order.totalKg, reweightKg, order.delivery.deductionKg, order.priceYuan);
          const statementNo = makeCode("NC-DZ", get().orders.length + 1);
          set((s) => ({
            orders: s.orders.map((o) =>
              o.id === id
                ? {
                    ...o,
                    status: "completed",
                    settlement: {
                      statementNo,
                      settleWeightKg: result.settleWeightKg,
                      amountYuan: result.amountYuan,
                      invoiceType: "增值税普通发票",
                      paymentTerm: o.paymentTerm,
                    },
                    timeline: appendTimeline(o, "completed", "已完成", o.buyerName),
                  }
                : o),
            wallet: [
              {
                id: newId("W"), direction: "in", amountYuan: result.amountYuan,
                counterparty: order.buyerName, summary: `订单 ${order.code} 货款结算`, createdAt: now(),
              },
              ...s.wallet,
            ],
            messages: appendMessage(s.messages, "结算通知", "结算完成", `${order.code} 已完成结算，金额 ${result.amountYuan.toFixed(2)} 元。`),
          }));
          return;
        }

        if (action === "rate" && order.status === "completed") {
          set((s) => ({
            orders: s.orders.map((o) => (o.id === id ? { ...o, ratingDone: true } : o)),
            messages: appendMessage(s.messages, "评价归档", "互评完成，订单归档", `${order.code} 已完成双方互评。`),
          }));
        }
      },

      markMessageRead: (id) => {
        set((s) => ({
          messages: s.messages.map((m) => (m.id === id ? { ...m, read: true } : m)),
        }));
      },

      markAllMessagesRead: () => {
        set((s) => ({ messages: s.messages.map((m) => ({ ...m, read: true })) }));
      },

      /** 主体审核：通过或驳回，同步更新 verified 标记 */
      auditRole: (id, status) => {
        set((s) => ({
          roles: s.roles.map((r) =>
            r.id === id ? { ...r, auditStatus: status, verified: status === "已通过" } : r),
          operationLogs: [
            {
              id: newId("LOG"), module: "主体审核", action: status === "已通过" ? "审核通过" : "审核驳回",
              operator: "平台运营专员", target: s.roles.find((r) => r.id === id)?.name ?? id, createdAt: now(),
            },
            ...s.operationLogs,
          ],
        }));
      },

      toggleBlacklist: (id) => {
        const target = get().roles.find((r) => r.id === id);
        if (!target) return;
        const next = !target.blacklisted;
        set((s) => ({
          roles: s.roles.map((r) => (r.id === id ? { ...r, blacklisted: next } : r)),
          operationLogs: [
            {
              id: newId("LOG"), module: "主体管理", action: next ? "加入黑名单" : "移出黑名单",
              operator: "平台运营专员", target: target.name, createdAt: now(),
            },
            ...s.operationLogs,
          ],
        }));
      },

      /** 撮合权重：单项 0-100，拖动后合计实时计算，打分时归一化 */
      setWeight: (key, value) => {
        const clamped = Math.max(0, Math.min(100, Math.round(value)));
        set((s) => ({ weights: { ...s.weights, [key]: clamped } }));
      },
      resetWeights: () => set({ weights: { ...DEFAULT_WEIGHTS } }),

      /** 价格录入：指导价行内编辑 */
      updateGuide: (breed, weightBand, patch) => {
        set((s) => ({
          guides: s.guides.map((g) =>
            g.breed === breed && g.weightBand === weightBand ? { ...g, ...patch } : g),
          operationLogs: [
            {
              id: newId("LOG"), module: "价格指导", action: "修改指导价",
              operator: "平台运营专员", target: `${breed} ${weightBand}`, createdAt: now(),
            },
            ...s.operationLogs,
          ],
        }));
      },

      /** 价格录入：当日行情价编辑，保存后行情页折线同步 */
      updatePrice: (date, priceYuan) => {
        set((s) => ({
          prices: s.prices.map((p) => (p.date === date ? { ...p, priceYuan } : p)),
        }));
      },

      /** 工单处理：待处理 -> 处理中，写入处理意见 */
      processTicket: (id, note) => {
        set((s) => ({
          tickets: s.tickets.map((t) =>
            t.id === id ? { ...t, status: "处理中", handleNote: note.trim() } : t),
        }));
      },
      archiveTicket: (id) => {
        set((s) => ({
          tickets: s.tickets.map((t) => (t.id === id ? { ...t, status: "已归档" } : t)),
        }));
      },

      /** 公告发布 */
      addNotice: (title, tag, content) => {
        set((s) => ({
          notices: [
            { id: newId("N"), title: title.trim(), tag, content: content.trim(), date: now().slice(0, 10) },
            ...s.notices,
          ],
          operationLogs: [
            {
              id: newId("LOG"), module: "公告管理", action: "发布公告",
              operator: "平台运营专员", target: title.trim(), createdAt: now(),
            },
            ...s.operationLogs,
          ],
        }));
      },
    }),
    {
      name: "nanchong-pig-step2",
      version: 4,
      partialize: (s) => ({
        currentRoleId: s.currentRoleId,
        bigFont: s.bigFont,
        plans: s.plans,
        demands: s.demands,
        orders: s.orders,
        messages: s.messages,
        wallet: s.wallet,
        matchLogs: s.matchLogs,
        roles: s.roles,
        guides: s.guides,
        prices: s.prices,
        tickets: s.tickets,
        notices: s.notices,
        weights: s.weights,
        operationLogs: s.operationLogs,
      }),
      /** 旧数据升级：补齐第 3 步字段与第 4 步演示样本，保留已有业务数据 */
      migrate: (persisted) => withDemoRecords(persisted as Partial<AppState>),
    },
  ),
);

/** 取当前角色对象，业务数据变化时不受影响 */
export function useCurrentRole(): Role {
  const id = useAppStore((s) => s.currentRoleId);
  return MOCK_DATA.roles.find((r) => r.id === id) ?? MOCK_DATA.roles[0];
}

/** 当前 buyer 是否具备账期授信资格 */
export function hasCreditLine(wallet: WalletFlow[]): boolean {
  return wallet.some((w) => w.direction === "in" && w.summary.includes("授信"));
}

/** 未读消息数 */
export function unreadCount(messages: Message[]): number {
  return messages.filter((m) => !m.read).length;
}
