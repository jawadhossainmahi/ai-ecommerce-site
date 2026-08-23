"use client";

import { DollarSign, Package, ShoppingCart, Users, Warehouse } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { useAsyncData } from "@/hooks/use-async-data";
import { AnalyticsService, EMPTY_ANALYTICS_SUMMARY } from "@/services/analytics.service";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueByBranchChart } from "@/components/dashboard/charts/revenue-by-branch-chart";
import { OrdersByStatusChart } from "@/components/dashboard/charts/orders-by-status-chart";
import { RevenueTrendChart } from "@/components/dashboard/charts/revenue-trend-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function AnalyticsPage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const isAllBranches = user?.role === "super_admin" && !branchId;

  const { data: summary } = useAsyncData(() => AnalyticsService.getSummary(branchId), [branchId], EMPTY_ANALYTICS_SUMMARY);

  if (!user) return null;

  const branchName = branches.find((b) => b.id === branchId)?.name;

  return (
    <div>
      <PageHeader
        title="Analytics"
        description={isAllBranches ? "Performance across every branch." : `Performance for ${branchName ?? "your branch"}.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5 mb-6">
        <StatCard label="Total Revenue" value={`৳${summary.totalRevenue.toLocaleString()}`} icon={DollarSign} />
        <StatCard label="Total Orders" value={String(summary.totalOrders)} icon={ShoppingCart} />
        <StatCard label="Customers" value={String(summary.totalCustomers)} icon={Users} />
        <StatCard label="Employees" value={String(summary.totalEmployees)} icon={Package} />
        <StatCard label="Inventory Value" value={`৳${summary.inventoryValue.toLocaleString()}`} icon={Warehouse} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 mb-6">
        {isAllBranches && (
          <Card>
            <CardHeader>
              <CardTitle>Revenue by branch</CardTitle>
            </CardHeader>
            <CardContent>
              <RevenueByBranchChart data={summary.revenueByBranch} />
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader>
            <CardTitle>Orders by status</CardTitle>
          </CardHeader>
          <CardContent>
            <OrdersByStatusChart data={summary.ordersByStatus} />
          </CardContent>
        </Card>
        <Card className={isAllBranches ? "lg:col-span-2" : ""}>
          <CardHeader>
            <CardTitle>Revenue trend</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueTrendChart data={summary.revenueTrend} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top products</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Units sold</TableHead>
                  <TableHead>Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.topProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground h-20">
                      No sales yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  summary.topProducts.map((p) => (
                    <TableRow key={p.productId}>
                      <TableCell>{p.name}</TableCell>
                      <TableCell>{p.unitsSold}</TableCell>
                      <TableCell>৳{p.revenue.toLocaleString()}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {isAllBranches && (
          <Card>
            <CardHeader>
              <CardTitle>Branch breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Branch</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead>Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.revenueByBranch.map((b) => (
                    <TableRow key={b.branchId}>
                      <TableCell>{b.branchName}</TableCell>
                      <TableCell>{b.orders}</TableCell>
                      <TableCell>৳{b.revenue.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
