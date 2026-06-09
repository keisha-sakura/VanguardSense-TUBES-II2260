"use client";

import { useEffect, useState, useCallback } from "react";
import { getPersonalSafetyLogs } from "../actions";
import { ShieldCheck, ShieldAlert, AlertCircle, Activity, Clock, HeartPulse } from "lucide-react";
import { TimeRangeSelector, TimeRange } from "@/components/dashboard/TimeRangeSelector";
import { cn } from "@/lib/utils";

export default function FallDetectorPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange | "all">("3h");

  const loadLogs = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getPersonalSafetyLogs(timeRange as string);
      setLogs(data);
    } catch (error) {
      console.error("Failed to load safety logs", error);
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    loadLogs();
    const interval = setInterval(loadLogs, 1500);
    return () => clearInterval(interval);
  }, [loadLogs]);

  return (
    <div className="max-w-8xl mx-auto space-y-6">
      <div className="bg-red-500/10 p-5 py-4 rounded-[1rem] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <HeartPulse className="w-7 h-7 text-red-500"/>
          <h1 className="text-[18px] font-bold tracking-tight">Personal Safety Logs</h1>
        </div>
        <TimeRangeSelector currentRange={timeRange as TimeRange} onChange={setTimeRange} color="rose" />
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border bg-secondary/30 flex justify-between items-center">
          <h2 className="font-semibold flex items-center gap-2">
            <Clock className="w-4 h-4" /> Latest Events
          </h2>
          {loading && <span className="text-xs text-muted-foreground animate-pulse">Loading...</span>}
        </div>
        
        <div className="divide-y divide-border">
          {logs.length === 0 && !loading ? (
            <div className="p-8 text-center text-muted-foreground">
              No events recorded in this time range.
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className={cn("p-4 flex items-start gap-4 transition-colors hover:bg-secondary/10", log.color)}>
                <div className="mt-1">
                    {log.iconName === "AlertTriangle" ? <ShieldAlert className="w-5 h-5 text-red-500" /> : <ShieldCheck className="w-5 h-5 text-emerald-600" />}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-start">
                    <p className="font-bold text-sm">{log.title}</p>
                    <span className="text-xs text-muted-foreground font-mono">
                      {log.time}
                    </span>
                  </div>
                  <p className="text-sm opacity-90">{log.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
