"use client";

import { useTheme } from "next-themes";

// Validated categorical + status palette (see dataviz skill reference).
const CATEGORICAL = {
  light: ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#4a3aa7", "#e34948"],
  dark: ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181", "#008300", "#9085e9", "#e66767"],
};

const SEQUENTIAL_BLUE = {
  light: "#2a78d6",
  dark: "#3987e5",
};

export const STATUS_COLORS: Record<string, string> = {
  Completed: "#0ca30c",
  Processing: "#2a78d6",
  Pending: "#fab219",
  Cancelled: "#d03b3b",
  Returned: "#4a3aa7",
};

export const CHART_CHROME = {
  light: { grid: "#e1e0d9", axis: "#c3c2b7", mutedText: "#898781", ink: "#0b0b0b" },
  dark: { grid: "#2c2c2a", axis: "#383835", mutedText: "#898781", ink: "#ffffff" },
};

export function useChartColors() {
  const { resolvedTheme } = useTheme();
  const mode = resolvedTheme === "dark" ? "dark" : "light";
  return {
    mode,
    categorical: CATEGORICAL[mode],
    sequential: SEQUENTIAL_BLUE[mode],
    chrome: CHART_CHROME[mode],
  };
}
