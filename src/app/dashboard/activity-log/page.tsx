"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { useAsyncData } from "@/hooks/use-async-data";
import { ActivityLogService } from "@/services/activity-log.service";
import type { ActivityLog } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable } from "@/components/shared/data-table";

export default function ActivityLogPage() {
  const { user } = useAuth();
  const { selectedBranchId } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;

  const { data: logs } = useAsyncData(() => ActivityLogService.getLogs(branchId), [branchId], []);

  const columns: ColumnDef<ActivityLog>[] = [
    {
      accessorKey: "timestamp",
      header: "When",
      cell: ({ row }) => new Date(row.original.timestamp).toLocaleString(),
    },
    { accessorKey: "userName", header: "User" },
    { accessorKey: "action", header: "Action" },
    {
      id: "target",
      header: "Target",
      accessorFn: (row) => (row.targetId ? `${row.targetType} #${row.targetId}` : row.targetType),
    },
  ];

  if (!user) return null;

  return (
    <div>
      <PageHeader title="Activity Log" description="Every create, update, and status change across your branch." />
      <DataTable columns={columns} data={logs} searchPlaceholder="Search activity…" />
    </div>
  );
}
