"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { SupplierService } from "@/services/supplier.service";
import type { Supplier } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable } from "@/components/shared/data-table";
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
  name: string;
  contact: string;
  email: string;
  branchId: string;
}

const EMPTY_FORM: FormState = { name: "", contact: "", email: "", branchId: "" };

export default function SuppliersPage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const showBranchColumn = user?.role === "super_admin" && !branchId;

  const [refreshKey, setRefreshKey] = useState(0);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const suppliers = useMemo(() => SupplierService.getSuppliers(branchId), [branchId, refreshKey]);

  function refresh() {
    setRefreshKey((k) => k + 1);
  }

  function openCreate() {
    setForm({ ...EMPTY_FORM, branchId: branchId ? String(branchId) : "" });
    setOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const resolvedBranchId = Number(form.branchId);
    if (!resolvedBranchId) {
      toast.error("Please select a branch.");
      return;
    }
    SupplierService.createSupplier({
      branchId: resolvedBranchId,
      name: form.name.trim(),
      contact: form.contact.trim(),
      email: form.email.trim(),
    });
    toast.success("Supplier added.");
    setOpen(false);
    refresh();
  }

  const columns: ColumnDef<Supplier>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "contact", header: "Contact" },
    { accessorKey: "email", header: "Email" },
    ...(showBranchColumn
      ? [
          {
            id: "branch",
            header: "Branch",
            accessorFn: (row: Supplier) => branches.find((b) => b.id === row.branchId)?.name ?? "—",
          } as ColumnDef<Supplier>,
        ]
      : []),
  ];

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Suppliers"
        description="Vendors you purchase inventory from."
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button onClick={openCreate} className="gap-1.5" />}>
              <Plus className="size-4" /> Add Supplier
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Add supplier</DialogTitle>
                <DialogDescription>Create a new supplier record.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact">Contact number</Label>
                  <Input
                    id="contact"
                    value={form.contact}
                    onChange={(e) => setForm({ ...form, contact: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                {showBranchColumn && (
                  <div className="space-y-1.5">
                    <Label>Branch</Label>
                    <Select
                      value={form.branchId}
                      onValueChange={(v) => setForm({ ...form, branchId: v ?? "" })}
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
                <DialogFooter>
                  <Button type="submit">Add supplier</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={suppliers} searchPlaceholder="Search suppliers…" />
    </div>
  );
}
