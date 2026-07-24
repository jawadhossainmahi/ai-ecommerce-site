import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  Completed: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  received: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  completed: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  active: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  Processing: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20",
  in_transit: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20",
  Pending: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20",
  pending: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20",
  on_leave: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20",
  Cancelled: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/20",
  cancelled: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/20",
  inactive: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/20",
  Returned: "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/20",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn("capitalize", STYLES[status] ?? "")}>
      {status.replace("_", " ")}
    </Badge>
  );
}
