"use client";

import { Download, Printer } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { useAsyncData } from "@/hooks/use-async-data";
import { AnalyticsService, EMPTY_ANALYTICS_SUMMARY } from "@/services/analytics.service";
import { OrderService } from "@/services/order.service";
import { CustomerService } from "@/services/customer.service";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;

  const { data: summary } = useAsyncData(() => AnalyticsService.getSummary(branchId), [branchId], EMPTY_ANALYTICS_SUMMARY);
  const { data: orders } = useAsyncData(() => OrderService.getOrders(branchId), [branchId], []);
  const { data: customers } = useAsyncData(() => CustomerService.getCustomers(branchId), [branchId], []);

  function exportOrdersCsv() {
    const rows: (string | number)[][] = [
      ["Order", "Customer", "Branch", "Items", "Total", "Payment", "Channel", "Status", "Date"],
      ...orders.map((o) => [
        o.id,
        customers.find((c) => c.id === o.customerId)?.name ?? "Walk-in",
        branches.find((b) => b.id === o.branchId)?.name ?? "—",
        o.items.reduce((sum, i) => sum + i.qty, 0),
        o.total,
        o.paymentMethod,
        o.channel,
        o.status,
        new Date(o.createdAt).toLocaleDateString(),
      ]),
    ];
    downloadCsv("orders-report.csv", rows);
  }

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Summary report, printable or exportable."
        action={
          <div className="flex gap-2 print:hidden">
            <Button variant="outline" onClick={exportOrdersCsv} className="gap-1.5">
              <Download className="size-4" /> Export orders CSV
            </Button>
            <Button onClick={() => window.print()} className="gap-1.5">
              <Printer className="size-4" /> Print
            </Button>
          </div>
        }
      />

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell className="text-muted-foreground">Total revenue</TableCell>
                  <TableCell className="text-right font-medium">৳{summary.totalRevenue.toLocaleString()}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-muted-foreground">Total orders</TableCell>
                  <TableCell className="text-right font-medium">{summary.totalOrders}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-muted-foreground">Customers</TableCell>
                  <TableCell className="text-right font-medium">{summary.totalCustomers}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-muted-foreground">Employees</TableCell>
                  <TableCell className="text-right font-medium">{summary.totalEmployees}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-muted-foreground">Inventory value</TableCell>
                  <TableCell className="text-right font-medium">৳{summary.inventoryValue.toLocaleString()}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue by branch</CardTitle>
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
      </div>
    </div>
  );
}
