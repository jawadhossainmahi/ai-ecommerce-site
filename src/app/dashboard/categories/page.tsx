"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { CategoryService } from "@/services/category.service";
import type { Category } from "@/lib/types";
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
  parentId: string;
  branchId: string;
}

const EMPTY_FORM: FormState = { name: "", parentId: "", branchId: "" };

export default function CategoriesPage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const showBranchColumn = user?.role === "super_admin" && !branchId;

  const [refreshKey, setRefreshKey] = useState(0);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const categories = useMemo(() => CategoryService.getCategories(branchId), [branchId, refreshKey]);

  function refresh() {
    setRefreshKey((k) => k + 1);
  }

  const formBranchId = branchId ?? (form.branchId ? Number(form.branchId) : undefined);
  const parentOptions = useMemo(
    () => (formBranchId ? categories.filter((c) => c.branchId === formBranchId) : []),
    [categories, formBranchId]
  );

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

    CategoryService.createCategory({
      branchId: resolvedBranchId,
      name: form.name.trim(),
      parentId: form.parentId ? Number(form.parentId) : null,
    });
    toast.success("Category created.");
    setOpen(false);
    refresh();
  }

  const columns = useMemo<ColumnDef<Category>[]>(() => {
    const cols: ColumnDef<Category>[] = [
      { accessorKey: "name", header: "Name" },
      {
        id: "parent",
        header: "Parent category",
        accessorFn: (row) => categories.find((c) => c.id === row.parentId)?.name ?? "—",
      },
    ];
    if (showBranchColumn) {
      cols.push({
        id: "branch",
        header: "Branch",
        accessorFn: (row) => branches.find((b) => b.id === row.branchId)?.name ?? "—",
      });
    }
    return cols;
  }, [categories, showBranchColumn, branches]);

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Organize products into categories per branch."
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button onClick={openCreate} className="gap-1.5" />}>
              <Plus className="size-4" /> Add Category
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Add category</DialogTitle>
                <DialogDescription>Create a new product category.</DialogDescription>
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
                {showBranchColumn && (
                  <div className="space-y-1.5">
                    <Label>Branch</Label>
                    <Select
                      value={form.branchId}
                      onValueChange={(v) => setForm({ ...form, branchId: v ?? "", parentId: "" })}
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
                <div className="space-y-1.5">
                  <Label>Parent category (optional)</Label>
                  <Select
                    value={form.parentId}
                    onValueChange={(v) => setForm({ ...form, parentId: v ?? "" })}
                    items={parentOptions.map((c) => ({ value: String(c.id), label: c.name }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="None" />
                    </SelectTrigger>
                    <SelectContent>
                      {parentOptions.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button type="submit">Create category</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={categories} searchPlaceholder="Search categories…" />
    </div>
  );
}
