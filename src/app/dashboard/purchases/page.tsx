"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { useAsyncData } from "@/hooks/use-async-data";
import { PurchaseService } from "@/services/purchase.service";
import { SupplierService } from "@/services/supplier.service";
import { ProductService } from "@/services/product.service";
import type { Purchase, PurchaseItem } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ItemRow {
  productId: string;
  qty: string;
  cost: string;
}

const EMPTY_ROW: ItemRow = { productId: "", qty: "1", cost: "" };

export default function PurchasesPage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const showBranchColumn = user?.role === "super_admin" && !branchId;

  const [open, setOpen] = useState(false);
  const [formBranchId, setFormBranchId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [rows, setRows] = useState<ItemRow[]>([EMPTY_ROW]);

  const { data: purchases, refresh } = useAsyncData(() => PurchaseService.getPurchases(branchId), [branchId], []);
  // Unscoped-by-branchId (page-level) lookup for rendering the table, independent of the
  // create dialog's own branch selection below.
  const { data: allSuppliers } = useAsyncData(() => SupplierService.getSuppliers(branchId), [branchId], []);

  const activeBranchId = branchId ?? (formBranchId ? Number(formBranchId) : undefined);
  const { data: suppliers } = useAsyncData(() => SupplierService.getSuppliers(activeBranchId), [activeBranchId], []);
  const { data: products } = useAsyncData(() => ProductService.getProducts(activeBranchId), [activeBranchId], []);

  function openCreate() {
    setFormBranchId(branchId ? String(branchId) : "");
    setSupplierId("");
    setRows([EMPTY_ROW]);
    setOpen(true);
  }

  function updateRow(index: number, patch: Partial<ItemRow>) {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    const resolvedBranchId = Number(formBranchId);
    if (!resolvedBranchId || !supplierId) {
      toast.error("Please select a branch and supplier.");
      return;
    }
    const items: PurchaseItem[] = rows
      .filter((r) => r.productId && Number(r.qty) > 0)
      .map((r) => {
        const product = products.find((p) => p.id === Number(r.productId));
        return {
          productId: Number(r.productId),
          name: product?.name ?? "Unknown",
          qty: Number(r.qty),
          cost: Number(r.cost) || 0,
        };
      });
    if (items.length === 0) {
      toast.error("Add at least one item.");
      return;
    }

    await PurchaseService.createPurchase({ branchId: resolvedBranchId, supplierId: Number(supplierId), items }, user);
    toast.success("Purchase order created.");
    setOpen(false);
    refresh();
  }

  async function handleReceive(purchase: Purchase) {
    if (!user) return;
    await PurchaseService.receivePurchase(purchase, user);
    toast.success(`Purchase #${purchase.id} received — stock updated.`);
    refresh();
  }

  const columns: ColumnDef<Purchase>[] = [
    {
      accessorKey: "id",
      header: "PO",
      cell: ({ row }) => <span className="font-medium">#{row.original.id}</span>,
    },
    {
      id: "supplier",
      header: "Supplier",
      accessorFn: (row) => allSuppliers.find((s) => s.id === row.supplierId)?.name ?? `#${row.supplierId}`,
    },
    ...(showBranchColumn
      ? [
          {
            id: "branch",
            header: "Branch",
            accessorFn: (row: Purchase) => branches.find((b) => b.id === row.branchId)?.name ?? "—",
          } as ColumnDef<Purchase>,
        ]
      : []),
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
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.status === "pending" ? (
          <Button variant="outline" size="sm" onClick={() => handleReceive(row.original)}>
            Mark received
          </Button>
        ) : null,
    },
  ];

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Purchases"
        description="Purchase orders placed with suppliers."
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button onClick={openCreate} className="gap-1.5" />}>
              <Plus className="size-4" /> New Purchase Order
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>New purchase order</DialogTitle>
                <DialogDescription>Order stock from a supplier.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {showBranchColumn && (
                    <div className="space-y-1.5">
                      <Label>Branch</Label>
                      <Select
                        value={formBranchId}
                        onValueChange={(v) => {
                          setFormBranchId(v ?? "");
                          setSupplierId("");
                          setRows([EMPTY_ROW]);
                        }}
                        items={branches.map((b) => ({ value: String(b.id), label: b.name }))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select branch" />
                        </SelectTrigger>
                        <SelectContent>
                          {branches.map((b) => (
                            <SelectItem key={b.id} value={String(b.id)}>
                              {b.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className={showBranchColumn ? "space-y-1.5" : "col-span-2 space-y-1.5"}>
                    <Label>Supplier</Label>
                    <Select
                      value={supplierId}
                      onValueChange={(v) => setSupplierId(v ?? "")}
                      items={suppliers.map((s) => ({ value: String(s.id), label: s.name }))}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select supplier" />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers.map((s) => (
                          <SelectItem key={s.id} value={String(s.id)}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Items</Label>
                  {rows.map((row, i) => (
                    <div key={i} className="flex items-end gap-2">
                      <div className="flex-1 space-y-1">
                        <Select
                          value={row.productId}
                          onValueChange={(v) => updateRow(i, { productId: v ?? "" })}
                          items={products.map((p) => ({ value: String(p.id), label: p.name }))}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Product" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((p) => (
                              <SelectItem key={p.id} value={String(p.id)}>
                                {p.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        className="w-20"
                        value={row.qty}
                        onChange={(e) => updateRow(i, { qty: e.target.value })}
                      />
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Cost"
                        className="w-24"
                        value={row.cost}
                        onChange={(e) => updateRow(i, { cost: e.target.value })}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setRows((prev) => prev.filter((_, idx) => idx !== i))}
                        disabled={rows.length === 1}
                      >
                        <Trash2 className="size-3.5 text-destructive" />
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={() => setRows((prev) => [...prev, EMPTY_ROW])}>
                    <Plus className="size-3.5" /> Add item
                  </Button>
                </div>

                <DialogFooter>
                  <Button type="submit">Create purchase order</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={purchases} searchPlaceholder="Search purchases…" />
    </div>
  );
}
