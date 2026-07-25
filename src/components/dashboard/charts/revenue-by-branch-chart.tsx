"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useChartColors } from "@/lib/chart-colors";
import type { BranchRevenue } from "@/services/analytics.service";

export function RevenueByBranchChart({ data }: { data: BranchRevenue[] }) {
  const { categorical, chrome } = useChartColors();

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={chrome.grid} vertical={false} />
        <XAxis
          dataKey="branchName"
          tick={{ fill: chrome.mutedText, fontSize: 12 }}
          axisLine={{ stroke: chrome.axis }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: chrome.mutedText, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={48}
        />
        <Tooltip
          cursor={{ fill: chrome.grid }}
          contentStyle={{ borderRadius: 8, border: "none", fontSize: 12 }}
          formatter={(value) => [`$${Number(value).toLocaleString()}`, "Revenue"]}
        />
        <Bar dataKey="revenue" fill={categorical[0]} radius={[4, 4, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}
