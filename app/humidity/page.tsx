"use client";

import { useEffect, useState, useCallback } from "react";
import { Droplets, Zap, AlertCircle, BarChart3 } from "lucide-react";
import { SensorChart } from "@/components/dashboard/SensorChart";
import { TimeRangeSelector, TimeRange } from "@/components/dashboard/TimeRangeSelector";
import { getDashboardData, getSensorData } from "../actions";
import { cn } from "@/lib/utils";

export default function HumidityPage() {
  const [data, setData] = useState<any[]>([]);
  const [dashboard, setDashboard] = useState<any>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>("10m");

  const fetchData = useCallback(async () => {
    try {
      const [db, history] = await Promise.all([
        getDashboardData(),
        getSensorData(["avg_humidity", "max_humidity"], timeRange)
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

  const { latest, analytics, todayInsight } = dashboard || {};
  const currentHumid = latest?.avg_humidity ?? "--";
  const status = (latest?.avg_humidity > 70) ? "WARNING" : "SAFE";

  const getQuickInsights = () => {
    const insights = [];
    if (currentHumid && currentHumid !== "--") {
        const humid = Number(currentHumid);
        if (humid > 70) insights.push(`Current humidity is ${humid}%, which is too high. Consider using a dehumidifier.`);
        else if (humid < 30) insights.push(`Current humidity is ${humid}%, which is too low. Consider using a humidifier.`);
        else insights.push(`Current humidity is ${humid}%, currently in the ideal range.`);
    }
    if (analytics?.recommendations) {
        analytics.recommendations.filter((r: string) => r.toLowerCase().includes("humid")).forEach((r: string) => insights.push(r));
    }
    return insights;
  };

  const insights = getQuickInsights();

  return (
    <div className="max-w-8xl mx-auto space-y-6">
      <div className="bg-[#d4edda] p-5 py-4 rounded-[1rem] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Droplets className="w-7 h-7 text-emerald-500"/>
          <h1 className="text-[18px] font-bold tracking-tight">Humidity Analysis</h1>
        </div>
        <TimeRangeSelector currentRange={timeRange} onChange={setTimeRange} color="emerald" hiddenOptions={['3h']} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border p-5 rounded-[1rem] relative overflow-hidden group">
          <p className="text-[9px] font-bold text-muted-foreground mb-1 uppercase tracking-wider">Current</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold">{currentHumid}</h2>
            <span className="text-[10px] font-medium text-muted-foreground">%</span>
          </div>
          <div className={cn(
            "mt-2 inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
            status === "SAFE" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
          )}>
            {status}
          </div>
        </div>

        <div className="bg-card border border-border p-5 rounded-[1rem]">
          <p className="text-[9px] font-bold text-muted-foreground mb-1 uppercase tracking-wider">Daily Peak</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold text-emerald-600">{todayInsight?.peak_humidity ?? "--"}</h2>
            <span className="text-[10px] font-medium text-muted-foreground">%</span>
          </div>
          <p className="mt-2 text-[9px] font-semibold text-muted-foreground/60 uppercase">Recorded today</p>
        </div>

        <div className="bg-card border border-border p-5 rounded-[1rem]">
          <p className="text-[9px] font-bold text-muted-foreground mb-1 uppercase tracking-wider">Daily Avg</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold">{todayInsight?.avg_humidity?.toFixed(1) ?? "--"}</h2>
            <span className="text-[10px] font-medium text-muted-foreground">%</span>
          </div>
          <p className="mt-2 text-[9px] font-semibold text-muted-foreground/60 uppercase">Across all logs</p>
        </div>

        
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="bg-card border border-border rounded-[1rem] p-6">
            <h3 className="text-base font-bold mb-6 flex items-center gap-2 tracking-tight">
              <BarChart3 className="w-4 h-4 text-emerald-500" />
              Live Humidity Trend
            </h3>
            <SensorChart 
              data={data} 
              dataKeys={["avg_humidity", "max_humidity"]}
              colors={["#10b981", "#6ee7b7"]}
              unit="%" 
              range={3} 
              step={0.2}
              timeRange={timeRange}
            />
          </div>
        </div>

        <div className="space-y-6">
          <section className="bg-[radial-gradient(circle_at_bottom_right,#d4edda_0%,#ffffff_100%)]  border border-border rounded-[1rem] p-6 h-full">
            <h3 className="text-base font-bold mb-6 flex items-center gap-2 tracking-tight">
              <Zap className="w-4 h-4 text-emerald-500" />
             Quick Insights
            </h3>
            <div className="space-y-3">
              {insights.map((insight: string, i: number) => (
                <div key={i} className="group relative p-4 bg-secondary/20 rounded-[1rem] border border-border/50 hover:bg-secondary/30 transition-all">
                  <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-emerald-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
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
