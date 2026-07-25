"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { OrderService } from "@/services/order.service";
import { CustomerService } from "@/services/customer.service";
import type { Order } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";

export default function ReturnsPage() {
  const { user } = useAuth();
  const { selectedBranchId } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;

  const [refreshKey, setRefreshKey] = useState(0);
  const customers = useMemo(() => CustomerService.getCustomers(branchId), [branchId]);
  const orders = useMemo(
    () => OrderService.getOrders(branchId).filter((o) => o.status === "Completed"),
    [branchId, refreshKey]
  );

  function refresh() {
    setRefreshKey((k) => k + 1);
  }

  function handleReturn(order: Order) {
    if (!user) return;
    if (!window.confirm(`Process a return for order #${order.id}? Items will be restocked.`)) return;
    OrderService.updateOrderStatus(order.id, "Returned", user);
    toast.success(`Order #${order.id} returned and restocked.`);
    refresh();
  }

  const columns: ColumnDef<Order>[] = [
    { accessorKey: "id", header: "Order", cell: ({ row }) => `#${row.original.id}` },
    {
      id: "customer",
      header: "Customer",
      accessorFn: (row) => customers.find((c) => c.id === row.customerId)?.name ?? "Walk-in",
    },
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
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) => (
        <Button variant="outline" size="sm" onClick={() => handleReturn(row.original)}>
          Process return
        </Button>
      ),
    },
  ];

  if (!user) return null;

  return (
    <div>
      <PageHeader title="Returns" description="Look up a completed order to process a return and restock." />
      <DataTable columns={columns} data={orders} searchPlaceholder="Search completed orders…" />
    </div>
  );
}
