import type { OrderStatus, RoleKey } from "@/lib/tokens";

export interface Role {
  id: RoleKey;
  name: string;
  subjectType: string;
  tier: string;
  creditScore: number;
  phone: string;
  region: string;
  certName: string;
  certExpireDate: string;
  verified: boolean;
  blacklisted: boolean;
}

export interface Plan {
  id: string;
  code: string;
  sellerId: string;
  sellerName: string;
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
  priceRange: string;
  status: "pending_review" | "in_pool" | "matched" | "completed" | "cancelled";
  createdAt: string;
}

export interface Demand {
  id: string;
  code: string;
  buyerId: string;
  buyerName: string;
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
  status: "matching" | "matched" | "closed";
  createdAt: string;
}

export interface TimelineItem {
  status: OrderStatus;
  label: string;
  time: string;
  operator: string;
}

export interface Delivery {
  quarantineCert: string;
  testReport: string;
  earTag: string;
  vehicleNo: string;
  carrier: string;
  reweightKg: number | null;
  deductionKg: number;
  qualityResult: string;
}

export interface Settlement {
  statementNo: string;
  settleWeightKg: number;
  amountYuan: number;
  invoiceType: string;
  paymentTerm: string;
}

export interface Order {
  id: string;
  code: string;
  planId: string;
  demandId: string;
  sellerId: string;
  sellerName: string;
  buyerId: string;
  buyerName: string;
  breed: string;
  quantity: number;
  totalKg: number;
  priceYuan: number;
  priceMode: "固定" | "区间";
  amountYuan: number;
  location: string;
  deliverDate: string;
  paymentTerm: string;
  status: OrderStatus;
  delivery: Delivery;
  settlement: Settlement;
  timeline: TimelineItem[];
  ratingDone: boolean;
  createdAt: string;
}

export interface PricePoint {
  date: string;
  breed: string;
  priceYuan: number;
}

export interface GuidePrice {
  breed: string;
  weightBand: string;
  min: number;
  max: number;
  trend: "up" | "down" | "flat";
}

export interface MatchLog {
  id: string;
  code: string;
  planCode: string;
  demandCode: string;
  sellerName: string;
  buyerName: string;
  factors: Record<string, number>;
  score: number;
  priceYuan: number;
  result: string;
  createdAt: string;
}

export interface Message {
  id: string;
  type: string;
  title: string;
  content: string;
  read: boolean;
  createdAt: string;
}

export interface WalletFlow {
  id: string;
  direction: "in" | "out";
  amountYuan: number;
  counterparty: string;
  summary: string;
  createdAt: string;
}

export interface Notice {
  id: string;
  title: string;
  date: string;
  tag: string;
}

export interface Ticket {
  id: string;
  orderCode: string;
  subject: string;
  status: "待处理" | "处理中" | "已关闭";
  createdAt: string;
}

export interface OperationLog {
  id: string;
  module: string;
  action: string;
  operator: string;
  target: string;
  createdAt: string;
}
