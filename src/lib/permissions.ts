import type { Role, Session } from "@/lib/types";
import {
  LayoutDashboard,
  Building2,
  BarChart3,
  Package,
  Tags,
  ShoppingCart,
  Users,
  UserCog,
  FileText,
  Settings,
  Boxes,
  CalendarClock,
  Truck,
  ScanLine,
  RotateCcw,
  ClipboardList,
  Warehouse,
  ArrowLeftRight,
  ScrollText,
  MessageCircleQuestion,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  branch_admin: "Branch Admin",
  manager: "Manager",
  cashier: "Cashier",
  inventory_manager: "Inventory Manager",
  delivery_staff: "Delivery Staff",
  customer: "Customer",
};

/**
 * Single source of truth for what each role sees in the dashboard sidebar.
 * Adding a role or a page is a config change here, not a per-page hand-edit.
 */
export const roleNav: Record<Role, NavItem[]> = {
  super_admin: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Branches", href: "/dashboard/branches", icon: Building2 },
    { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
    { label: "Products", href: "/dashboard/products", icon: Package },
    { label: "Categories", href: "/dashboard/categories", icon: Tags },
    { label: "Orders", href: "/dashboard/orders", icon: ShoppingCart },
    { label: "Customers", href: "/dashboard/customers", icon: Users },
    { label: "Users", href: "/dashboard/users", icon: UserCog },
    { label: "Inventory", href: "/dashboard/inventory", icon: Boxes },
    { label: "Assistant Reports", href: "/dashboard/assistant-reports", icon: MessageCircleQuestion },
    { label: "Reports", href: "/dashboard/reports", icon: FileText },
    { label: "Activity Log", href: "/dashboard/activity-log", icon: ScrollText },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
  ],
  branch_admin: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Products", href: "/dashboard/products", icon: Package },
    { label: "Categories", href: "/dashboard/categories", icon: Tags },
    { label: "Orders", href: "/dashboard/orders", icon: ShoppingCart },
    { label: "Customers", href: "/dashboard/customers", icon: Users },
    { label: "Inventory", href: "/dashboard/inventory", icon: Boxes },
    { label: "Staff", href: "/dashboard/staff", icon: UserCog },
    { label: "Assistant Reports", href: "/dashboard/assistant-reports", icon: MessageCircleQuestion },
    { label: "Reports", href: "/dashboard/reports", icon: FileText },
    { label: "Activity Log", href: "/dashboard/activity-log", icon: ScrollText },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
  ],
  manager: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Orders", href: "/dashboard/orders", icon: ShoppingCart },
    { label: "Inventory", href: "/dashboard/inventory", icon: Boxes },
    { label: "Staff Schedule", href: "/dashboard/staff", icon: CalendarClock },
    { label: "Customers", href: "/dashboard/customers", icon: Users },
    { label: "Assistant Reports", href: "/dashboard/assistant-reports", icon: MessageCircleQuestion },
  ],
  cashier: [
    { label: "POS", href: "/dashboard/pos", icon: ScanLine },
    { label: "Orders", href: "/dashboard/orders", icon: ShoppingCart },
    { label: "Returns", href: "/dashboard/returns", icon: RotateCcw },
  ],
  inventory_manager: [
    { label: "Stock", href: "/dashboard/inventory", icon: Warehouse },
    { label: "Purchases", href: "/dashboard/purchases", icon: ClipboardList },
    { label: "Suppliers", href: "/dashboard/suppliers", icon: Truck },
    { label: "Transfers", href: "/dashboard/transfers", icon: ArrowLeftRight },
  ],
  delivery_staff: [
    { label: "Deliveries", href: "/dashboard/orders", icon: Truck },
  ],
  customer: [],
};

export const DEFAULT_ROUTE: Record<Role, string> = {
  super_admin: "/dashboard",
  branch_admin: "/dashboard",
  manager: "/dashboard",
  cashier: "/dashboard/pos",
  inventory_manager: "/dashboard/inventory",
  delivery_staff: "/dashboard/orders",
  customer: "/shop",
};

/** Every dashboard route not in this map is allowed for every staff role. */
const ROUTE_ROLES: Record<string, Role[]> = {
  "/dashboard/branches": ["super_admin"],
  "/dashboard/users": ["super_admin"],
  "/dashboard/analytics": ["super_admin", "branch_admin"],
  "/dashboard/staff": ["super_admin", "branch_admin", "manager"],
  "/dashboard/settings": ["super_admin", "branch_admin"],
  "/dashboard/pos": ["super_admin", "branch_admin", "cashier"],
  "/dashboard/returns": ["super_admin", "branch_admin", "cashier"],
  "/dashboard/purchases": ["super_admin", "branch_admin", "inventory_manager"],
  "/dashboard/suppliers": ["super_admin", "branch_admin", "inventory_manager"],
  "/dashboard/transfers": ["super_admin", "branch_admin", "inventory_manager"],
  "/dashboard/activity-log": ["super_admin", "branch_admin"],
  "/dashboard/assistant-reports": ["super_admin", "branch_admin", "manager"],
};

export function canAccessRoute(role: Role, pathname: string): boolean {
  const allowed = ROUTE_ROLES[pathname];
  if (!allowed) return role !== "customer";
  return allowed.includes(role);
}

/** Branch-scoping guard: super_admin bypasses, everyone else is pinned to their own branch. */
export function canAccessBranch(user: Session, branchId: number | null | undefined): boolean {
  if (user.role === "super_admin") return true;
  if (branchId == null) return false;
  return user.branchId === branchId;
}

/** Resolves the effective branch filter for a data query: undefined means "no filter" (all branches). */
export function effectiveBranchId(user: Session, selectedBranchId: number | null): number | undefined {
  if (user.role === "super_admin") return selectedBranchId ?? undefined;
  return user.branchId ?? undefined;
}
