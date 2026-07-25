"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Minus, Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { ProductService } from "@/services/product.service";
import { CategoryService } from "@/services/category.service";
import type { Product } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Boxes, AlertTriangle, Wallet } from "lucide-react";

export default function InventoryPage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const showBranchColumn = user?.role === "super_admin" && !branchId;

  const [refreshKey, setRefreshKey] = useState(0);
  const products = useMemo(() => ProductService.getProducts(branchId), [branchId, refreshKey]);
  const categories = useMemo(() => CategoryService.getCategories(branchId), [branchId]);

  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const totalValue = products.reduce((sum, p) => sum + p.stock * p.cost, 0);
  const lowStockCount = products.filter((p) => p.stock <= p.lowStockThreshold).length;

  function refresh() {
    setRefreshKey((k) => k + 1);
  }

  function adjust(product: Product, delta: number) {
    if (!user) return;
    ProductService.adjustStock(product.id, delta, user);
    refresh();
  }

  function resetLow(product: Product) {
    if (!user) return;
    ProductService.adjustStock(product.id, product.lowStockThreshold + 10 - product.stock, user);
    toast.success(`${product.name} restocked.`);
    refresh();
  }

  const columns: ColumnDef<Product>[] = [
    {
      accessorKey: "name",
      header: "Product",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.name}</div>
          <div className="text-xs text-muted-foreground">{row.original.sku}</div>
        </div>
      ),
    },
    {
      id: "category",
      header: "Category",
      accessorFn: (row) => categories.find((c) => c.id === row.categoryId)?.name ?? "—",
    },
    ...(showBranchColumn
      ? [
          {
            id: "branch",
            header: "Branch",
            accessorFn: (row: Product) => branches.find((b) => b.id === row.branchId)?.name ?? "—",
          } as ColumnDef<Product>,
        ]
      : []),
    {
      accessorKey: "stock",
      header: "Stock",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-xs" onClick={() => adjust(row.original, -1)} disabled={row.original.stock === 0}>
            <Minus className="size-3" />
          </Button>
          <span
            className={
              row.original.stock <= row.original.lowStockThreshold
                ? "w-8 text-center font-medium text-amber-600 dark:text-amber-400"
                : "w-8 text-center"
            }
          >
            {row.original.stock}
          </span>
          <Button variant="outline" size="icon-xs" onClick={() => adjust(row.original, 1)}>
            <Plus className="size-3" />
          </Button>
        </div>
      ),
    },
    {
      id: "value",
      header: "Stock value",
      accessorFn: (row) => row.stock * row.cost,
      cell: ({ row }) => `৳${(row.original.stock * row.original.cost).toLocaleString()}`,
    },
    {
      id: "restock",
      header: "",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.stock <= row.original.lowStockThreshold ? (
          <Button variant="outline" size="sm" onClick={() => resetLow(row.original)}>
            Quick restock
          </Button>
        ) : null,
    },
  ];

  if (!user) return null;

  return (
    <div>
      <PageHeader title="Inventory" description="Stock levels across your catalog." />
      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <StatCard label="Total units in stock" value={totalStock.toLocaleString()} icon={Boxes} />
        <StatCard label="Inventory value" value={`৳${totalValue.toLocaleString()}`} icon={Wallet} />
        <StatCard label="Low stock items" value={String(lowStockCount)} icon={AlertTriangle} />
      </div>
      <DataTable columns={columns} data={products} searchPlaceholder="Search inventory…" />
    </div>
  );
}
