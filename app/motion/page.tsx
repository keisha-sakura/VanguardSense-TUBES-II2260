"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { Activity, Clock, Zap, BarChart3 } from "lucide-react";
import { getDashboardData, getMotionLogs } from "../actions";
import { TimeRangeSelector, TimeRange } from "@/components/dashboard/TimeRangeSelector";

export default function MotionPage() {
  const [data, setData] = useState<any[]>([]);
  const [dashboard, setDashboard] = useState<any>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>("3h");

  const fetchData = useCallback(async () => {
    try {
      const [db, history] = await Promise.all([
        getDashboardData(),
        getMotionLogs(timeRange as string)
      ]);
      setDashboard(db);
      setData(history);
    } catch (err) {
      console.error(err);
    }
  }, [timeRange]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const { peakMotion, todayInsight, prevInsight, latestMotion } = dashboard || {};
  
  const isMotionActive = () => {
    if (!latestMotion?.detected_at) return false;
    const lastEvent = new Date(latestMotion.detected_at).getTime();
    const now = new Date().getTime();
    return (now - lastEvent) < 60000;
  };

  const isMotion = isMotionActive();

  function cn(...classes: any[]) {
    return classes.filter(Boolean).join(" ");
  }

  const getQuickInsights = useMemo(() => {
    const insights = [];
    
    // Comparison Insight
    if (todayInsight && prevInsight) {
        if (todayInsight.motion_count < prevInsight.motion_count) {
            insights.push(`Today's motion activity is lower than yesterday.`);
        } else if (todayInsight.motion_count > prevInsight.motion_count) {
            insights.push(`Motion activity is higher today than yesterday.`);
        } else {
            insights.push(`Motion activity is stable compared to yesterday.`);
        }
    }

    // General Status Insight
    if (todayInsight && todayInsight.motion_count < 10) {
        insights.push(`Motion levels are low and safe.`);
    } else {
        insights.push(`Motion activity detected. Ensure security settings are active.`);
    }
    
    return insights;
  }, [todayInsight, prevInsight]);

  return (
    <div className="max-w-8xl mx-auto space-y-6">
      <div className="bg-[#e8d5f5] p-5 py-4 rounded-[1rem] flex flex-col md:flex-row md:items-center gap-4">
          <Activity className="w-7 h-7 text-purple-600"/>
          <h1 className="text-[18px] font-bold tracking-tight">Motion Analysis</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border p-6 rounded-[1rem] md:col-span-1 flex flex-col items-center justify-center text-center">
          <div className={cn(
            "w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-all duration-700",
            isMotion ? "bg-purple-100 text-purple-600 scale-105" : "bg-secondary text-muted-foreground"
          )}>
            <Activity className={cn("w-8 h-8", isMotion && "animate-pulse")} />
          </div>
          <h2 className="text-xl font-bold">{isMotion ? "Motion Active" : "No Activity"}</h2>
          <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Live Detection</p>
        </div>

        <div className="bg-card border border-border p-6 rounded-[1rem] md:col-span-2">
          <h3 className="text-base font-bold mb-6 flex items-center gap-2 tracking-tight">
    
            Activity Patterns
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 bg-secondary/30 rounded-[1rem] border border-border/50">
              <p className="text-[9px] font-bold text-muted-foreground uppercase mb-1.5">Peak Hour</p>
              <p className="text-2xl font-bold text-purple-600">
                  {peakMotion?.hour != null 
                    ? (() => {
                        const peakHour = Number(peakMotion.hour);
                        const currentHour = new Date().getHours();
                        if (peakHour === currentHour) {
                          return `${String(peakHour).padStart(2, '0')}:00 - Now`;
                        } else {
                          return `${String(peakHour).padStart(2, '0')}:00 - ${String(peakHour + 1).padStart(2, '0')}:00`;
                        }
                      })()
                    : "--:--"
                  }
              </p>
              <p className="text-[9px] font-semibold text-muted-foreground mt-1">{peakMotion?.motion_count || 0} events</p>
            </div>
            <div className="p-5 bg-secondary/30 rounded-[1rem] border border-border/50">
              <p className="text-[9px] font-bold text-muted-foreground uppercase mb-1.5">Total Today</p>
              <p className="text-2xl font-bold">{todayInsight?.motion_count || 0}</p>
              <p className="text-[9px] font-semibold text-muted-foreground mt-1">Vs {prevInsight?.motion_count || 0} yesterday</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-border bg-secondary/30 flex justify-between items-center">
              <h2 className="font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-purple-500" /> Hourly Activity Logs
              </h2>
              <TimeRangeSelector currentRange={timeRange} onChange={setTimeRange} color="purple" hiddenOptions={['10m']} />
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-secondary/20">
                        <tr>
                            <th className="px-6 py-3">Date</th>
                            <th className="px-6 py-3">Hour</th>
                            <th className="px-6 py-3 text-right">Detections</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {data.map((row: any, i: number) => (
                            <tr key={i} className="bg-card hover:bg-secondary/10">
                                <td className="px-6 py-4 font-mono text-xs">{row.day}</td>
                                <td className="px-6 py-4 font-mono text-xs">{String(row.hour).padStart(2, '0')}:00</td>
                                <td className="px-6 py-4 text-right font-bold">{row.motion_count}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          <section className="bg-[radial-gradient(circle_at_bottom_right,#e8d5f5_0%,#ffffff_100%)]  border border-border rounded-[1rem] p-6 h-full">
            <h3 className="text-base font-bold mb-6 flex items-center gap-2 tracking-tight">
              <Zap className="w-4 h-4 text-purple-500" />
             Quick Insights
            </h3>
            <div className="space-y-3">
              {getQuickInsights.map((insight: string, i: number) => (
                <div key={i} className="group relative p-4 bg-secondary/20 rounded-[1rem] border border-border/50 hover:bg-secondary/30 transition-all">
                  <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-purple-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  <p className="text-[13px] font-medium leading-tight">{insight}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
