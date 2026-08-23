"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { useAsyncData } from "@/hooks/use-async-data";
import { ProductService } from "@/services/product.service";
import { CategoryService } from "@/services/category.service";
import type { Product, ProductStatus } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ProductImageUploader } from "@/components/dashboard/product-image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

const STATUS_OPTIONS: ProductStatus[] = ["active", "draft", "archived"];

interface FormState {
  name: string;
  sku: string;
  categoryId: string;
  price: string;
  cost: string;
  stock: string;
  lowStockThreshold: string;
  status: ProductStatus;
  description: string;
  branchId: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  sku: "",
  categoryId: "",
  price: "",
  cost: "",
  stock: "",
  lowStockThreshold: "5",
  status: "active",
  description: "",
  branchId: "",
};

export default function ProductsPage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const showBranchColumn = user?.role === "super_admin" && !branchId;

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const { data: products, refresh } = useAsyncData(() => ProductService.getProducts(branchId), [branchId], []);

  const formBranchId = editing?.branchId ?? branchId ?? (form.branchId ? Number(form.branchId) : undefined);
  const { data: categories } = useAsyncData(() => CategoryService.getCategories(formBranchId), [formBranchId], []);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, branchId: branchId ? String(branchId) : "" });
    setOpen(true);
  }

  function openEdit(product: Product) {
    setEditing(product);
    setForm({
      name: product.name,
      sku: product.sku,
      categoryId: String(product.categoryId),
      price: String(product.price),
      cost: String(product.cost),
      stock: String(product.stock),
      lowStockThreshold: String(product.lowStockThreshold),
      status: product.status,
      description: product.description,
      branchId: String(product.branchId),
    });
    setOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;

    const resolvedBranchId = editing ? editing.branchId : Number(form.branchId);
    if (!resolvedBranchId || !form.categoryId) {
      toast.error("Please select a branch and category.");
      return;
    }

    const payload = {
      branchId: resolvedBranchId,
      name: form.name.trim(),
      sku: form.sku.trim(),
      categoryId: Number(form.categoryId),
      price: Number(form.price) || 0,
      cost: Number(form.cost) || 0,
      stock: Number(form.stock) || 0,
      lowStockThreshold: Number(form.lowStockThreshold) || 0,
      imageUrl: editing?.imageUrl ?? "",
      status: form.status,
      description: form.description.trim(),
    };

    if (editing) {
      await ProductService.updateProduct(editing.id, payload, user);
      toast.success("Product updated.");
      setOpen(false);
    } else {
      const created = await ProductService.createProduct(payload, user);
      toast.success("Product created. Add photos below, then close this dialog.");
      setEditing(created);
    }

    refresh();
  }

  async function handleDelete(product: Product) {
    if (!user) return;
    if (!window.confirm(`Delete "${product.name}"? This can't be undone.`)) return;
    await ProductService.removeProduct(product.id, user);
    toast.success("Product deleted.");
    refresh();
  }

  const columns = useMemo<ColumnDef<Product>[]>(() => {
    const cols: ColumnDef<Product>[] = [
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
        accessorKey: "price",
        header: "Price",
        cell: ({ row }) => `৳${row.original.price.toLocaleString()}`,
      },
      {
        accessorKey: "stock",
        header: "Stock",
        cell: ({ row }) => (
          <span
            className={
              row.original.stock <= row.original.lowStockThreshold
                ? "font-medium text-amber-600 dark:text-amber-400"
                : ""
            }
          >
            {row.original.stock}
          </span>
        ),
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
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(row.original)}>
              <Pencil className="size-3.5" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => handleDelete(row.original)}>
              <Trash2 className="size-3.5 text-destructive" />
            </Button>
          </div>
        ),
      }
    );

    return cols;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, showBranchColumn, branches]);

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage your catalog, pricing, and stock levels."
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button onClick={openCreate} className="gap-1.5" />}>
              <Plus className="size-4" /> Add Product
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{editing ? "Edit product" : "Add product"}</DialogTitle>
                <DialogDescription>
                  {editing ? "Update product details." : "Create a new product in the catalog."}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2 space-y-1.5">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sku">SKU</Label>
                    <Input
                      id="sku"
                      value={form.sku}
                      onChange={(e) => setForm({ ...form, sku: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Category</Label>
                    <Select
                      value={form.categoryId}
                      onValueChange={(v) => setForm({ ...form, categoryId: v ?? "" })}
                      items={categories.map((c) => ({ value: String(c.id), label: c.name }))}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={String(c.id)}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {!editing && showBranchColumn && (
                    <div className="col-span-2 space-y-1.5">
                      <Label>Branch</Label>
                      <Select
                        value={form.branchId}
                        onValueChange={(v) => setForm({ ...form, branchId: v ?? "", categoryId: "" })}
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
                    <Label htmlFor="price">Price</Label>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cost">Cost</Label>
                    <Input
                      id="cost"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.cost}
                      onChange={(e) => setForm({ ...form, cost: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="stock">Stock</Label>
                    <Input
                      id="stock"
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="lowStock">Low stock alert</Label>
                    <Input
                      id="lowStock"
                      type="number"
                      min="0"
                      value={form.lowStockThreshold}
                      onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Status</Label>
                    <Select
                      value={form.status}
                      onValueChange={(v) => v && setForm({ ...form, status: v as ProductStatus })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
                          <SelectItem key={s} value={s} className="capitalize">
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                  </div>
                </div>

                {editing && <ProductImageUploader productId={editing.id} />}

                <DialogFooter>
                  <Button type="submit">{editing ? "Save changes" : "Create product"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={products} searchPlaceholder="Search products…" />
    </div>
  );
}
