"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { CustomerService } from "@/services/customer.service";
import type { Customer } from "@/lib/types";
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
  email: string;
  phone: string;
  address: string;
  branchId: string;
}

const EMPTY_FORM: FormState = { name: "", email: "", phone: "", address: "", branchId: "" };

export default function CustomersPage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const showBranchColumn = user?.role === "super_admin" && !branchId;

  const [refreshKey, setRefreshKey] = useState(0);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const customers = useMemo(() => CustomerService.getCustomers(branchId), [branchId, refreshKey]);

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

    CustomerService.createCustomer({
      branchId: resolvedBranchId,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      addresses: form.address.trim() ? [form.address.trim()] : [],
    });
    toast.success("Customer added.");
    setOpen(false);
    refresh();
  }

  const columns = useMemo<ColumnDef<Customer>[]>(() => {
    const cols: ColumnDef<Customer>[] = [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "email", header: "Email" },
      { accessorKey: "phone", header: "Phone" },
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
        id: "address",
        header: "Address",
        accessorFn: (row) => row.addresses[0] ?? "—",
      },
      {
        accessorKey: "createdAt",
        header: "Joined",
        cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
      }
    );
    return cols;
  }, [showBranchColumn, branches]);

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Everyone who has shopped at your branch."
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button onClick={openCreate} className="gap-1.5" />}>
              <Plus className="size-4" /> Add Customer
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Add customer</DialogTitle>
                <DialogDescription>Create a new customer record.</DialogDescription>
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
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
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
                  <Button type="submit">Add customer</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={customers} searchPlaceholder="Search customers…" />
    </div>
  );
}
