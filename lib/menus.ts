import {
  Home, Sprout, ShoppingBasket, ClipboardList, BarChart3, UserRound,
  LayoutDashboard, ClipboardCheck, SlidersHorizontal, Ticket,
  FileBarChart2, WalletCards, Megaphone,
} from "lucide-react";
import type { RoleKey } from "@/lib/tokens";

export interface MenuItem {
  href: string;
  label: string;
  icon: typeof Home;
}

/** 移动端底部 4 tab，按角色过滤 */
const HOME: MenuItem = { href: "/m", label: "首页", icon: Home };
const SELL: MenuItem = { href: "/m/sell", label: "卖猪", icon: Sprout };
const BUY: MenuItem = { href: "/m/buy", label: "买猪", icon: ShoppingBasket };
const ORDERS: MenuItem = { href: "/m/orders", label: "订单", icon: ClipboardList };
const MARKET: MenuItem = { href: "/m/market", label: "行情", icon: BarChart3 };
const PROFILE: MenuItem = { href: "/m/profile", label: "我的", icon: UserRound };

/** 每个角色固定 4 个 tab，切换角色后可见菜单随之刷新 */
const MOBILE_TABS: Record<RoleKey, MenuItem[]> = {
  farmer: [HOME, SELL, ORDERS, PROFILE],
  slaughter: [HOME, BUY, ORDERS, PROFILE],
  broker: [HOME, BUY, ORDERS, PROFILE],
  operator: [HOME, MARKET, ORDERS, PROFILE],
  regulator: [HOME, MARKET, ORDERS, PROFILE],
};

export function mobileTabsFor(role: RoleKey): MenuItem[] {
  return MOBILE_TABS[role];
}

/** 后台左侧 9 项菜单，按角色过滤：管理端用户只看统计 */
const ALL_ADMIN_MENUS: (MenuItem & { roles: RoleKey[] })[] = [
  { href: "/admin", label: "数据看板", icon: LayoutDashboard, roles: ["operator", "regulator"] },
  { href: "/admin/review", label: "主体审核", icon: ClipboardCheck, roles: ["operator"] },
  { href: "/admin/match", label: "撮合管理", icon: SlidersHorizontal, roles: ["operator"] },
  { href: "/admin/orders", label: "订单管理", icon: ClipboardList, roles: ["operator"] },
  { href: "/admin/prices", label: "价格录入", icon: BarChart3, roles: ["operator", "regulator"] },
  { href: "/admin/settlement", label: "结算与账期", icon: WalletCards, roles: ["operator", "regulator"] },
  { href: "/admin/tickets", label: "纠纷工单", icon: Ticket, roles: ["operator"] },
  { href: "/admin/notice", label: "公告管理", icon: Megaphone, roles: ["operator", "regulator"] },
  { href: "/admin/report", label: "月度报表", icon: FileBarChart2, roles: ["operator", "regulator"] },
];

export function adminMenusFor(role: RoleKey): MenuItem[] {
  return ALL_ADMIN_MENUS.filter((m) => m.roles.includes(role)).map(
    ({ href, label, icon }) => ({ href, label, icon }),
  );
}
