"use client";

import Link from "next/link";
import { useMemo } from "react";
import { DollarSign, ShoppingCart, Users, Briefcase, AlertTriangle } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId, ROLE_LABELS } from "@/lib/permissions";
import { useAsyncData } from "@/hooks/use-async-data";
import { AnalyticsService, EMPTY_ANALYTICS_SUMMARY } from "@/services/analytics.service";
import { ProductService } from "@/services/product.service";
import { OrderService } from "@/services/order.service";
import { CustomerService } from "@/services/customer.service";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { RevenueByBranchChart } from "@/components/dashboard/charts/revenue-by-branch-chart";
import { OrdersByStatusChart } from "@/components/dashboard/charts/orders-by-status-chart";
import { RevenueTrendChart } from "@/components/dashboard/charts/revenue-trend-chart";
import { Badge } from "@/components/ui/badge";

export default function DashboardHomePage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();

  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const isAllBranches = user?.role === "super_admin" && !branchId;

  const { data: summary } = useAsyncData(() => AnalyticsService.getSummary(branchId), [branchId], EMPTY_ANALYTICS_SUMMARY);
  const { data: lowStock } = useAsyncData(
    () => ProductService.getLowStock(branchId).then((products) => products.slice(0, 5)),
    [branchId],
    []
  );
  const { data: recentOrders } = useAsyncData(
    () =>
      OrderService.getOrders(branchId).then((orders) =>
        orders
          .slice()
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5)
      ),
    [branchId],
    []
  );
  const { data: customers } = useAsyncData(() => CustomerService.getCustomers(branchId), [branchId], []);

  if (!user) return null;

  const branchName = branches.find((b) => b.id === branchId)?.name;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={
          isAllBranches
            ? "Combined view across all branches"
            : branchName
              ? `${branchName} overview`
              : `Welcome back, ${user.name.split(" ")[0]}`
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard label="Revenue" value={`$${summary.totalRevenue.toLocaleString()}`} icon={DollarSign} />
        <StatCard label="Orders" value={summary.totalOrders.toLocaleString()} icon={ShoppingCart} />
        <StatCard label="Customers" value={summary.totalCustomers.toLocaleString()} icon={Users} sub={`${customers.length} on file`} />
        <StatCard label="Employees" value={summary.totalEmployees.toLocaleString()} icon={Briefcase} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {isAllBranches ? "Revenue by Branch" : "Revenue Trend"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isAllBranches ? (
              <RevenueByBranchChart data={summary.revenueByBranch} />
            ) : (
              <RevenueTrendChart data={summary.revenueTrend} />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <OrdersByStatusChart data={summary.ordersByStatus} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentOrders.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
            {recentOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between text-sm">
                <div>
                  <Link href="/dashboard/orders" className="font-medium hover:underline">
                    Order #{o.id}
                  </Link>
                  <p className="text-muted-foreground text-xs">{new Date(o.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">${o.total.toLocaleString()}</span>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-500" />
              Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {lowStock.length === 0 && <p className="text-sm text-muted-foreground">All products are well stocked.</p>}
            {lowStock.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <div>
                  <Link href="/dashboard/products" className="font-medium hover:underline">
                    {p.name}
                  </Link>
                  <p className="text-muted-foreground text-xs">SKU {p.sku}</p>
                </div>
                <Badge variant="outline" className="border-amber-500/30 text-amber-600 dark:text-amber-400">
                  {p.stock} left
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {user.role === "super_admin" && (
        <p className="text-xs text-muted-foreground mt-4">
          Signed in as {ROLE_LABELS[user.role]}. Use the branch switcher above to drill into a single branch.
        </p>
      )}
    </div>
  );
}
