"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useChartColors } from "@/lib/chart-colors";

export function RevenueTrendChart({ data }: { data: { date: string; revenue: number }[] }) {
  const { sequential, chrome } = useChartColors();

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={chrome.grid} vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: chrome.mutedText, fontSize: 11 }}
          axisLine={{ stroke: chrome.axis }}
          tickLine={false}
        />
        <YAxis tick={{ fill: chrome.mutedText, fontSize: 12 }} axisLine={false} tickLine={false} width={48} />
        <Tooltip
          contentStyle={{ borderRadius: 8, border: "none", fontSize: 12 }}
          formatter={(value) => [`$${Number(value).toLocaleString()}`, "Revenue"]}
        />
        <Line
          type="monotone"
          dataKey="revenue"
          stroke={sequential}
          strokeWidth={2}
          dot={{ r: 3, fill: sequential }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
