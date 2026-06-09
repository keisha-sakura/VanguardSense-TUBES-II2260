"use client";

import { useEffect, useState, useCallback } from "react";
import { Wind, Zap, AlertCircle, BarChart3 } from "lucide-react";
import { SensorChart } from "@/components/dashboard/SensorChart";
import { TimeRangeSelector, TimeRange } from "@/components/dashboard/TimeRangeSelector";
import { getDashboardData, getSensorData } from "../actions";

export default function GasPage() {
  const [data, setData] = useState<any[]>([]);
  const [dashboard, setDashboard] = useState<any>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>("10m");

  const fetchData = useCallback(async () => {
    try {
      const [db, history] = await Promise.all([
        getDashboardData(),
        getSensorData(["avg_gas", "max_gas"], timeRange)
      ]);
      setDashboard(db);
      setData(history);
    } catch (err) {
      console.error(err);
    }
  }, [timeRange]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const { latest, todayInsight } = dashboard || {};
  const currentGas = latest?.avg_gas ?? "--";

  function cn(...classes: any[]) {
    return classes.filter(Boolean).join(" ");
  }

  const getQuickInsights = () => {
    const insights = [];
    if (latest?.avg_gas !== undefined && latest.avg_gas !== null && latest.avg_gas !== "--") {
        const gas = Number(latest.avg_gas);
        const maxHistory = data.length > 0 ? Math.max(...data.map((d: any) => d.max_gas || 0)) : 0;
        
        if (maxHistory > 300 && gas <= 300) {
            insights.push(`It reached ${maxHistory} ppm earlier, but has stabilized since then.`);
        } else if (gas > 300) {
            insights.push(`Current gas level is ${gas} ppm. Caution is advised, ensure good air circulation.`);
        } else {
            insights.push(`Current gas level is ${gas} ppm, which is safe.`);
        }
    }
    return insights;
  };

  const insights = getQuickInsights();

  return (
    <div className="max-w-8xl mx-auto space-y-6">
      <div className="bg-[#fde8cc] p-5 py-4 rounded-[1rem] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Wind className="w-7 h-7 text-orange-500"/>
          <h1 className="text-[18px] font-bold tracking-tight">Gas Monitoring</h1>
        </div>
        <TimeRangeSelector currentRange={timeRange} onChange={setTimeRange} color="orange" hiddenOptions={['3h']} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border p-5 rounded-[1rem]">
          <p className="text-[9px] font-bold text-muted-foreground mb-1 uppercase tracking-wider">Current</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold">{currentGas}</h2>
            <span className="text-[10px] font-medium text-muted-foreground">ppm</span>
          </div>
        </div>

        <div className="bg-card border border-border p-5 rounded-[1rem]">
          <p className="text-[9px] font-bold text-muted-foreground mb-1 uppercase tracking-wider">Peak Today</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold text-orange-600">{todayInsight?.peak_gas ?? "--"}</h2>
            <span className="text-[10px] font-medium text-muted-foreground">ppm</span>
          </div>
        </div>

        <div className="bg-card border border-border p-5 rounded-[1rem]">
          <p className="text-[9px] font-bold text-muted-foreground mb-1 uppercase tracking-wider">Threshold</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold text-rose-500">600</h2>
            <span className="text-[10px] font-medium text-muted-foreground">ppm</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="bg-card border border-border rounded-[1rem] p-6">
            <h3 className="text-base font-bold mb-6 flex items-center gap-2 tracking-tight">
              <BarChart3 className="w-4 h-4 text-orange-500" />
              Gas Exposure Timeline
            </h3>
            <SensorChart 
              data={data} 
              dataKeys={["avg_gas", "max_gas"]}
              colors={["#f97316", "#ef4444"]}
              unit="ppm" 
              timeRange={timeRange}
            />
          </div>
        </div>

        <div className="space-y-6">
          <section className="bg-[radial-gradient(circle_at_bottom_right,#fde8cc_0%,#ffffff_100%)]  border border-border rounded-[1rem] p-6 h-full">
            <h3 className="text-base font-bold mb-6 flex items-center gap-2 tracking-tight">
              <Zap className="w-4 h-4 text-orange-500" />
             Quick Insights
            </h3>
            <div className="space-y-3">
              {insights.map((insight: string, i: number) => (
                <div key={i} className="group relative p-4 bg-gradient-to-br from-white to-secondary/30 rounded-[1rem] border border-border/50 hover:bg-secondary/30 transition-all">
                  <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-orange-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  <p className="text-sm font-medium leading-tight text-foreground">{insight}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
