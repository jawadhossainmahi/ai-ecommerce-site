"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Eye } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { OrderService } from "@/services/order.service";
import { CustomerService } from "@/services/customer.service";
import type { Order, OrderStatus } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

const STATUS_OPTIONS: OrderStatus[] = ["Pending", "Processing", "Completed", "Cancelled", "Returned"];

export default function OrdersPage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const showBranchColumn = user?.role === "super_admin" && !branchId;

  const [refreshKey, setRefreshKey] = useState(0);
  const [viewing, setViewing] = useState<Order | null>(null);

  const orders = useMemo(() => OrderService.getOrders(branchId), [branchId, refreshKey]);
  const customers = useMemo(() => CustomerService.getCustomers(branchId), [branchId]);

  function refresh() {
    setRefreshKey((k) => k + 1);
  }

  function handleStatusChange(order: Order, status: OrderStatus) {
    if (!user) return;
    OrderService.updateOrderStatus(order.id, status, user);
    toast.success(`Order #${order.id} marked ${status.toLowerCase()}.`);
    refresh();
  }

  const columns = useMemo<ColumnDef<Order>[]>(() => {
    const cols: ColumnDef<Order>[] = [
      {
        accessorKey: "id",
        header: "Order",
        cell: ({ row }) => <span className="font-medium">#{row.original.id}</span>,
      },
      {
        id: "customer",
        header: "Customer",
        accessorFn: (row) => customers.find((c) => c.id === row.customerId)?.name ?? "Walk-in",
      },
    ];

    if (showBranchColumn) {
      cols.push({
        id: "branch",
        header: "Branch",
        accessorFn: (row) => branches.find((b) => b.id === row.branchId)?.name ?? "—",
      });
    }

    cols.push(
      {
        id: "items",
        header: "Items",
        accessorFn: (row) => row.items.reduce((sum, i) => sum + i.qty, 0),
      },
      {
        accessorKey: "total",
        header: "Total",
        cell: ({ row }) => `৳${row.original.total.toLocaleString()}`,
      },
      {
        accessorKey: "paymentMethod",
        header: "Payment",
        cell: ({ row }) => <span className="capitalize">{row.original.paymentMethod.replace("_", " ")}</span>,
      },
      {
        accessorKey: "channel",
        header: "Channel",
        cell: ({ row }) => <span className="uppercase text-xs">{row.original.channel}</span>,
      },
      {
        accessorKey: "createdAt",
        header: "Date",
        cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Select
            value={row.original.status}
            onValueChange={(v) => v && handleStatusChange(row.original, v as OrderStatus)}
          >
            <SelectTrigger size="sm" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <Button variant="ghost" size="icon-sm" onClick={() => setViewing(row.original)}>
            <Eye className="size-3.5" />
          </Button>
        ),
      }
    );

    return cols;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customers, showBranchColumn, branches]);

  if (!user) return null;

  const viewingCustomer = viewing ? customers.find((c) => c.id === viewing.customerId) : undefined;

  return (
    <div>
      <PageHeader title="Orders" description="View and manage orders across your branch." />
      <DataTable columns={columns} data={orders} searchPlaceholder="Search orders…" />

      <Dialog open={!!viewing} onOpenChange={(v) => !v && setViewing(null)}>
        <DialogContent className="sm:max-w-md">
          {viewing && (
            <>
              <DialogHeader>
                <DialogTitle>Order #{viewing.id}</DialogTitle>
                <DialogDescription>
                  {viewingCustomer?.name ?? "Walk-in customer"} · {new Date(viewing.createdAt).toLocaleString()}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                {viewing.items.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between text-sm">
                    <span>
                      {item.name} <span className="text-muted-foreground">× {item.qty}</span>
                    </span>
                    <span>৳{(item.price * item.qty).toLocaleString()}</span>
                  </div>
                ))}
                <Separator />
                <div className="flex items-center justify-between font-medium">
                  <span>Total</span>
                  <span>৳{viewing.total.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between pt-2 text-sm text-muted-foreground">
                  <span className="capitalize">{viewing.paymentMethod.replace("_", " ")} · {viewing.channel}</span>
                  <StatusBadge status={viewing.status} />
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
