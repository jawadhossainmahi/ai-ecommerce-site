import { BranchRepository } from "@/repositories/branch.repository";
import { OrderRepository } from "@/repositories/order.repository";
import { ProductRepository } from "@/repositories/product.repository";
import { CustomerRepository } from "@/repositories/customer.repository";
import { UserRepository } from "@/repositories/user.repository";
import type { Order } from "@/lib/types";

export interface BranchRevenue {
  branchId: number;
  branchName: string;
  revenue: number;
  orders: number;
}

export interface AnalyticsSummary {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalEmployees: number;
  inventoryValue: number;
  revenueByBranch: BranchRevenue[];
  ordersByStatus: { status: string; count: number }[];
  bestSellingBranch: BranchRevenue | null;
  topProducts: { productId: number; name: string; unitsSold: number; revenue: number }[];
  revenueTrend: { date: string; revenue: number }[];
}

export const EMPTY_ANALYTICS_SUMMARY: AnalyticsSummary = {
  totalRevenue: 0,
  totalOrders: 0,
  totalCustomers: 0,
  totalEmployees: 0,
  inventoryValue: 0,
  revenueByBranch: [],
  ordersByStatus: [],
  bestSellingBranch: null,
  topProducts: [],
  revenueTrend: [],
};

function completedOrders(orders: Order[]) {
  return orders.filter((o) => o.status !== "Cancelled" && o.status !== "Returned");
}

export const AnalyticsService = {
  async getSummary(branchId?: number): Promise<AnalyticsSummary> {
    const [allBranches, allOrdersUnfiltered, products, customers, allEmployees] = await Promise.all([
      BranchRepository.findAll(),
      OrderRepository.findAll(branchId),
      ProductRepository.findAll(branchId),
      CustomerRepository.findAll(branchId),
      UserRepository.findAll(branchId),
    ]);

    const branches = branchId ? allBranches.filter((b) => b.id === branchId) : allBranches;
    const orders = completedOrders(allOrdersUnfiltered);
    const employees = allEmployees.filter((u) => u.role !== "customer" && u.role !== "super_admin");

    const revenueByBranch: BranchRevenue[] = branches.map((b) => {
      const branchOrders = orders.filter((o) => o.branchId === b.id);
      return {
        branchId: b.id,
        branchName: b.name,
        revenue: branchOrders.reduce((sum, o) => sum + o.total, 0),
        orders: branchOrders.length,
      };
    });

    const bestSellingBranch =
      revenueByBranch.length > 0
        ? revenueByBranch.reduce((best, curr) => (curr.revenue > best.revenue ? curr : best))
        : null;

    const statusCounts = new Map<string, number>();
    for (const order of allOrdersUnfiltered) {
      statusCounts.set(order.status, (statusCounts.get(order.status) ?? 0) + 1);
    }

    const productSales = new Map<number, { name: string; unitsSold: number; revenue: number }>();
    for (const order of orders) {
      for (const item of order.items) {
        const existing = productSales.get(item.productId) ?? { name: item.name, unitsSold: 0, revenue: 0 };
        existing.unitsSold += item.qty;
        existing.revenue += item.qty * item.price;
        productSales.set(item.productId, existing);
      }
    }
    const topProducts = Array.from(productSales.entries())
      .map(([productId, v]) => ({ productId, ...v }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const trendMap = new Map<string, number>();
    for (const order of orders) {
      const date = order.createdAt.slice(0, 10);
      trendMap.set(date, (trendMap.get(date) ?? 0) + order.total);
    }
    const revenueTrend = Array.from(trendMap.entries())
      .map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalRevenue: orders.reduce((sum, o) => sum + o.total, 0),
      totalOrders: allOrdersUnfiltered.length,
      totalCustomers: customers.length,
      totalEmployees: employees.length,
      inventoryValue: products.reduce((sum, p) => sum + p.stock * p.cost, 0),
      revenueByBranch,
      ordersByStatus: Array.from(statusCounts.entries()).map(([status, count]) => ({ status, count })),
      bestSellingBranch,
      topProducts,
      revenueTrend,
    };
  },
};
