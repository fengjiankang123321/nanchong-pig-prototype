"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { RoleKey } from "@/lib/tokens";
import type {
  Role, Plan, Demand, Order, PricePoint, GuidePrice, MatchLog,
  Message, WalletFlow, Notice, Ticket, OperationLog,
} from "@/lib/types";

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

/** 初始 mock 数据集中管理，便于测试页打印与重置 */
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
};

interface AppState {
  currentRoleId: RoleKey;
  bigFont: boolean;
  setRole: (id: RoleKey) => void;
  toggleBigFont: () => void;
  resetDemo: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentRoleId: "farmer",
      bigFont: false,
      setRole: (id) => set({ currentRoleId: id }),
      toggleBigFont: () => set((state) => ({ bigFont: !state.bigFont })),
      resetDemo: () => set({ currentRoleId: "farmer", bigFont: false }),
    }),
    {
      name: "nanchong-pig-step1",
      partialize: (state) => ({
        currentRoleId: state.currentRoleId,
        bigFont: state.bigFont,
      }),
    },
  ),
);

/** 取当前角色对象 */
export function useCurrentRole(): Role {
  const id = useAppStore((s) => s.currentRoleId);
  return MOCK_DATA.roles.find((r) => r.id === id) ?? MOCK_DATA.roles[0];
}
