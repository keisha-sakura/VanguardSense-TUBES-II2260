"use client";

import Link from "next/link";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip } from "recharts";

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  status?: "SAFE" | "WARNING" | "DANGER";
  href: string;
  color: "blue" | "green" | "orange" | "purple";
  sparklineData?: { value: number }[];
  yDomain?: [number, number];
}

const colorMap = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400",
  green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400",
  orange: "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400",
  purple: "bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400",
};

const strokeMap = {
  blue: "#3b82f6",
  green: "#10b981",
  orange: "#f97316",
  purple: "#a855f7",
};

const statusStyles = {
  SAFE: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20",
  WARNING: "text-amber-600 bg-amber-50 dark:bg-amber-900/20",
  DANGER: "text-rose-600 bg-rose-50 dark:bg-rose-900/20",
};

export function StatCard({ label, value, unit, icon: Icon, status, href, color, sparklineData, yDomain }: StatCardProps) {
  return (
    <Link href={href}>
      <div className="group p-4 bg-card border border-border rounded-[1rem] hover:bg-secondary/20 transition-all duration-300">
        <div className="flex justify-between items-start mb-3">
          <div className={cn("p-2 rounded-[1rem] transition-transform group-hover:scale-105 duration-300", colorMap[color])}>
            <Icon className="w-3.5 h-3.5" />
          </div>
          {status && (
            <div className={cn(
              "flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
              statusStyles[status]
            )}>
              {status}
            </div>
          )}
        </div>

        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-[9px] font-bold text-muted-foreground mb-0.5 uppercase tracking-widest">{label}</p>
            <div className="flex items-baseline gap-1">
              <h3 className="text-lg font-bold tracking-tight">{value}</h3>
              {unit && <span className="text-[10px] text-muted-foreground font-medium">{unit}</span>}
            </div>
          </div>

          {sparklineData && sparklineData.length > 1 && (
            <div className="w-24 h-10 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sparklineData}>
                  <YAxis domain={yDomain} hide />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-1 text-[10px] border border-gray-100 shadow-sm rounded">
                            {payload[0].value} {unit}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={strokeMap[color]}
                    strokeWidth={1.5}
                    dot={false}
                    activeDot={{ r: 4, fill: strokeMap[color], strokeWidth: 0 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
