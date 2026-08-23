"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useBranch } from "@/context/branch-context";
import { ROLE_LABELS } from "@/lib/permissions";
import { useAsyncData } from "@/hooks/use-async-data";
import { UserService } from "@/services/user.service";
import type { Role, User } from "@/lib/types";

type SafeUser = Omit<User, "password">;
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

const ROLES = Object.keys(ROLE_LABELS) as Role[];

interface FormState {
  name: string;
  email: string;
  password: string;
  role: Role;
  branchId: string;
}

const EMPTY_FORM: FormState = { name: "", email: "", password: "demo123", role: "manager", branchId: "" };

export default function UsersPage() {
  const { branches } = useBranch();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SafeUser | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const { data: users, refresh } = useAsyncData(() => UserService.getUsers(), [], []);
  const needsBranch = form.role !== "super_admin";

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  }

  function openEdit(user: SafeUser) {
    setEditing(user);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      branchId: user.branchId ? String(user.branchId) : "",
    });
    setOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (needsBranch && !form.branchId) {
      toast.error("Please select a branch for this role.");
      return;
    }

    if (editing) {
      const payload: Partial<User> = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        branchId: needsBranch ? Number(form.branchId) : null,
      };
      if (form.password.trim()) payload.password = form.password;
      await UserService.updateUser(editing.id, payload);
      toast.success("User updated.");
    } else {
      await UserService.createUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        branchId: needsBranch ? Number(form.branchId) : null,
      });
      toast.success("User created.");
    }
    setOpen(false);
    refresh();
  }

  async function handleDelete(user: SafeUser) {
    if (!window.confirm(`Remove "${user.name}"? This can't be undone.`)) return;
    await UserService.removeUser(user.id);
    toast.success("User removed.");
    refresh();
  }

  const columns: ColumnDef<SafeUser>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.name}</div>
          <div className="text-xs text-muted-foreground">{row.original.email}</div>
        </div>
      ),
    },
    {
      id: "role",
      header: "Role",
      accessorFn: (row) => ROLE_LABELS[row.role],
    },
    {
      id: "branch",
      header: "Branch",
      accessorFn: (row) => branches.find((b) => b.id === row.branchId)?.name ?? "—",
    },
    {
      accessorKey: "createdAt",
      header: "Joined",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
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
    },
  ];

  return (
    <div>
      <PageHeader
        title="Users"
        description="Everyone with a login across every branch."
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button onClick={openCreate} className="gap-1.5" />}>
              <Plus className="size-4" /> Add User
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>{editing ? "Edit user" : "Add user"}</DialogTitle>
                <DialogDescription>
                  {editing ? "Update this user's access." : "Create a new login for a staff member."}
                </DialogDescription>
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
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editing ? "Leave blank to keep current password" : undefined}
                    required={!editing}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Role</Label>
                  <Select
                    value={form.role}
                    onValueChange={(v) => v && setForm({ ...form, role: v as Role, branchId: "" })}
                    items={ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {needsBranch && (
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
                  <Button type="submit">{editing ? "Save changes" : "Create user"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={users} searchPlaceholder="Search users…" />
    </div>
  );
}
