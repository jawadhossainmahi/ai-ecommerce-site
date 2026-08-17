"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import { AssistantReportService } from "@/services/assistant-report.service";
import { BranchService } from "@/services/branch.service";
import type { AssistantReport } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";

export default function AssistantReportsPage() {
  const { user } = useAuth();
  const { selectedBranchId } = useBranch();
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;

  const [refreshKey, setRefreshKey] = useState(0);
  const branches = useMemo(() => BranchService.getBranches(), []);
  const reports = useMemo(() => AssistantReportService.getReports(branchId), [branchId, refreshKey]);

  function handleResolve(report: AssistantReport) {
    AssistantReportService.resolveReport(report.id);
    toast.success("Marked as resolved.");
    setRefreshKey((k) => k + 1);
  }

  const columns: ColumnDef<AssistantReport>[] = [
    { accessorKey: "productQuery", header: "Customer asked for" },
    {
      id: "customer",
      header: "Customer",
      accessorFn: (row) => row.customerName ?? "Guest",
    },
    {
      id: "branch",
      header: "Branch",
      accessorFn: (row) => (row.branchId ? branches.find((b) => b.id === row.branchId)?.name : "All branches") ?? "—",
    },
    {
      accessorKey: "createdAt",
      header: "Reported",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleString(),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) =>
        row.original.status === "open" ? (
          <Button variant="outline" size="sm" onClick={() => handleResolve(row.original)}>
            Mark resolved
          </Button>
        ) : null,
    },
  ];

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Assistant Reports"
        description="Products shoppers asked for that the storefront assistant couldn't find — a live signal for what to stock next."
      />
      <DataTable columns={columns} data={reports} searchPlaceholder="Search reports…" />
    </div>
  );
}
