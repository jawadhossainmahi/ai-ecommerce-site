"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { useAsyncData } from "@/hooks/use-async-data";
import { TransferService } from "@/services/transfer.service";
import { ProductService } from "@/services/product.service";
import type { InventoryTransfer } from "@/lib/types";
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

interface FormState {
  fromBranchId: string;
  toBranchId: string;
  productId: string;
  qty: string;
}

const EMPTY_FORM: FormState = { fromBranchId: "", toBranchId: "", productId: "", qty: "1" };

export default function TransfersPage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const { data: transfers, refresh } = useAsyncData(() => TransferService.getTransfers(branchId), [branchId], []);
  const { data: fromProducts } = useAsyncData(
    () => (form.fromBranchId ? ProductService.getProducts(Number(form.fromBranchId)) : Promise.resolve([])),
    [form.fromBranchId],
    []
  );

  function openCreate() {
    setForm({ ...EMPTY_FORM, fromBranchId: branchId ? String(branchId) : "" });
    setOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    const fromBranchId = Number(form.fromBranchId);
    const toBranchId = Number(form.toBranchId);
    if (!fromBranchId || !toBranchId || !form.productId) {
      toast.error("Please select both branches and a product.");
      return;
    }
    if (fromBranchId === toBranchId) {
      toast.error("Source and destination branch must differ.");
      return;
    }
    const product = fromProducts.find((p) => p.id === Number(form.productId));
    await TransferService.createTransfer(
      {
        fromBranchId,
        toBranchId,
        productId: Number(form.productId),
        productName: product?.name ?? "Unknown",
        qty: Number(form.qty) || 0,
      },
      user
    );
    toast.success("Transfer requested.");
    setOpen(false);
    refresh();
  }

  async function handleComplete(transfer: InventoryTransfer) {
    if (!user) return;
    await TransferService.completeTransfer(transfer, user);
    toast.success(`Transfer #${transfer.id} completed.`);
    refresh();
  }

  async function handleCancel(transfer: InventoryTransfer) {
    if (!user) return;
    await TransferService.cancelTransfer(transfer.id, user);
    toast.success(`Transfer #${transfer.id} cancelled.`);
    refresh();
  }

  const columns: ColumnDef<InventoryTransfer>[] = [
    { accessorKey: "id", header: "Transfer", cell: ({ row }) => `#${row.original.id}` },
    { accessorKey: "productName", header: "Product" },
    {
      id: "from",
      header: "From",
      accessorFn: (row) => branches.find((b) => b.id === row.fromBranchId)?.name ?? "—",
    },
    {
      id: "to",
      header: "To",
      accessorFn: (row) => branches.find((b) => b.id === row.toBranchId)?.name ?? "—",
    },
    { accessorKey: "qty", header: "Qty" },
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
          <div className="flex justify-end gap-1.5">
            <Button variant="outline" size="sm" onClick={() => handleComplete(row.original)}>
              Complete
            </Button>
            <Button variant="ghost" size="sm" onClick={() => handleCancel(row.original)}>
              Cancel
            </Button>
          </div>
        ) : null,
    },
  ];

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Transfers"
        description="Move stock between branches."
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button onClick={openCreate} className="gap-1.5" />}>
              <Plus className="size-4" /> Request Transfer
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Request transfer</DialogTitle>
                <DialogDescription>Move a product from one branch to another.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>From branch</Label>
                  <Select
                    value={form.fromBranchId}
                    onValueChange={(v) => setForm({ ...form, fromBranchId: v ?? "", productId: "" })}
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
                <div className="space-y-1.5">
                  <Label>To branch</Label>
                  <Select
                    value={form.toBranchId}
                    onValueChange={(v) => setForm({ ...form, toBranchId: v ?? "" })}
                    items={branches
                      .filter((b) => String(b.id) !== form.fromBranchId)
                      .map((b) => ({ value: String(b.id), label: b.name }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches
                        .filter((b) => String(b.id) !== form.fromBranchId)
                        .map((b) => (
                          <SelectItem key={b.id} value={String(b.id)}>
                            {b.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Product</Label>
                  <Select
                    value={form.productId}
                    onValueChange={(v) => setForm({ ...form, productId: v ?? "" })}
                    items={fromProducts.map((p) => ({ value: String(p.id), label: p.name }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={form.fromBranchId ? "Select product" : "Choose a branch first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {fromProducts.map((p) => (
                        <SelectItem key={p.id} value={String(p.id)}>
                          {p.name} ({p.stock} in stock)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="qty">Quantity</Label>
                  <Input
                    id="qty"
                    type="number"
                    min="1"
                    value={form.qty}
                    onChange={(e) => setForm({ ...form, qty: e.target.value })}
                    required
                  />
                </div>
                <DialogFooter>
                  <Button type="submit">Request transfer</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={transfers} searchPlaceholder="Search transfers…" />
    </div>
  );
}
