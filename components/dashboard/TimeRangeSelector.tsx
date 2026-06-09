"use client";

import { cn } from "@/lib/utils";

export type TimeRange = "10m" | "3h" | "1d" | "1w" | "1m";

interface TimeRangeSelectorProps {
  currentRange: TimeRange;
  onChange: (range: TimeRange) => void;
  color?: "blue" | "emerald" | "orange" | "rose" | "purple";
  hiddenOptions?: TimeRange[];
}

const ranges: { label: string; value: TimeRange }[] = [
  { label: "10m", value: "10m" },
  { label: "3h", value: "3h" },
  { label: "1 Day", value: "1d" },
  { label: "1 Week", value: "1w" },
  { label: "1 Month", value: "1m" },
];

const colorStyles = {
  blue: "bg-blue-500 text-white",
  emerald: "bg-emerald-500 text-white",
  orange: "bg-orange-500 text-white",
  rose: "bg-rose-500 text-white",
  purple: "bg-purple-500 text-white",
};

export function TimeRangeSelector({ currentRange, onChange, color = "blue", hiddenOptions = [] }: TimeRangeSelectorProps) {
  return (
    <div className="flex gap-1 bg-secondary/50 p-1 rounded-lg w-fit">
      {ranges
        .filter((r) => !hiddenOptions.includes(r.value))
        .map((r) => (
        <button
          key={r.value}
          onClick={() => onChange(r.value)}
          className={cn(
            "px-3 py-1 rounded-md text-[10px] font-bold uppercase transition-all",
            currentRange === r.value
              ? colorStyles[color as keyof typeof colorStyles]
              : "text-muted-foreground hover:bg-secondary"
          )}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}
