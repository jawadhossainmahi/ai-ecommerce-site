"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId, ROLE_LABELS } from "@/lib/permissions";
import { StaffService, type StaffWithUser } from "@/services/staff.service";
import type { Staff } from "@/lib/types";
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
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type StaffStatus = Staff["status"];
const STATUS_OPTIONS: StaffStatus[] = ["active", "on_leave", "inactive"];

interface FormState {
  position: string;
  shift: string;
  status: StaffStatus;
}

export default function StaffPage() {
  const { user } = useAuth();
  const { selectedBranchId, branches } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;
  const showBranchColumn = user?.role === "super_admin" && !branchId;

  const [refreshKey, setRefreshKey] = useState(0);
  const [editing, setEditing] = useState<StaffWithUser | null>(null);
  const [form, setForm] = useState<FormState>({ position: "", shift: "", status: "active" });

  const staff = useMemo(() => StaffService.getStaff(branchId), [branchId, refreshKey]);

  function refresh() {
    setRefreshKey((k) => k + 1);
  }

  function openEdit(record: StaffWithUser) {
    setEditing(record);
    setForm({ position: record.position, shift: record.shift, status: record.status });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    StaffService.updateStaff(editing.id, {
      position: form.position.trim(),
      shift: form.shift.trim(),
      status: form.status,
    });
    toast.success("Staff record updated.");
    setEditing(null);
    refresh();
  }

  const columns: ColumnDef<StaffWithUser>[] = [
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
      accessorFn: (row) => ROLE_LABELS[row.role as keyof typeof ROLE_LABELS] ?? row.role,
    },
    { accessorKey: "position", header: "Position" },
    { accessorKey: "shift", header: "Shift" },
    ...(showBranchColumn
      ? [
          {
            id: "branch",
            header: "Branch",
            accessorFn: (row: StaffWithUser) => branches.find((b) => b.id === row.branchId)?.name ?? "—",
          } as ColumnDef<StaffWithUser>,
        ]
      : []),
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
        <div className="flex justify-end">
          <Button variant="ghost" size="icon-sm" onClick={() => openEdit(row.original)}>
            <Pencil className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  if (!user) return null;

  return (
    <div>
      <PageHeader title="Staff" description="Schedules and employment status for your team." />
      <DataTable columns={columns} data={staff} searchPlaceholder="Search staff…" />

      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit staff record</DialogTitle>
            <DialogDescription>{editing?.name}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="position">Position</Label>
              <Input
                id="position"
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="shift">Shift</Label>
              <Input
                id="shift"
                value={form.shift}
                onChange={(e) => setForm({ ...form, shift: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => v && setForm({ ...form, status: v as StaffStatus })}
                items={STATUS_OPTIONS.map((s) => ({ value: s, label: s.replace("_", " ") }))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
