"use client";

import { useEffect, useState, useCallback } from "react";
import { Thermometer, Zap, AlertCircle, BarChart3 } from "lucide-react";
import { SensorChart } from "@/components/dashboard/SensorChart";
import { TimeRangeSelector, TimeRange } from "@/components/dashboard/TimeRangeSelector";
import { getDashboardData, getSensorData } from "../actions";
import { cn } from "@/lib/utils";

export default function TemperaturePage() {
  const [data, setData] = useState<any[]>([]);
  const [dashboard, setDashboard] = useState<any>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>("10m");

  const fetchData = useCallback(async () => {
    try {
      const [db, history] = await Promise.all([
        getDashboardData(),
        getSensorData(["avg_temperature", "max_temperature"], timeRange)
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
  const currentTemp = latest?.avg_temperature ?? "--";
  const status = (latest?.avg_temperature > 30) ? "WARNING" : "SAFE";

  const getQuickInsights = () => {
    const insights = [];
    if (currentTemp && currentTemp !== "--") {
        const temp = Number(currentTemp);
        if (temp > 30) insights.push(`Current temperature is ${temp}°C, which is quite high. Ensure proper ventilation.`);
        else if (temp < 20) insights.push(`Current temperature is ${temp}°C, which is a bit low. Consider turning on the heater.`);
        else insights.push(`Current temperature is ${temp}°C, currently safe and stable.`);
    }
    if (analytics?.recommendations) {
        analytics.recommendations.filter((r: string) => r.toLowerCase().includes("temp")).forEach((r: string) => insights.push(r));
    }
    return insights;
  };

  const insights = getQuickInsights();

  return (
    <div className="max-w-8xl mx-auto space-y-6">
      <div className="bg-[#d6eaf8] p-5 py-4 rounded-[1rem] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Thermometer className="w-7 h-7 text-primary"/>
          <h1 className="text-[18px] font-bold tracking-tight">Temperature Analysis</h1>
        </div>
        <TimeRangeSelector currentRange={timeRange} onChange={setTimeRange} color="blue" hiddenOptions={['3h']} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border p-5 rounded-[1rem] relative overflow-hidden group">
          <p className="text-[9px] font-bold text-muted-foreground mb-1 uppercase tracking-wider">Current</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold">{currentTemp}</h2>
            <span className="text-[10px] font-medium text-muted-foreground">°C</span>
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
            <h2 className="text-2xl font-bold text-blue-600">{todayInsight?.peak_temperature ?? "--"}</h2>
            <span className="text-[10px] font-medium text-muted-foreground">°C</span>
          </div>
          <p className="mt-2 text-[9px] font-semibold text-muted-foreground/60 uppercase">Recorded today</p>
        </div>

        <div className="bg-card border border-border p-5 rounded-[1rem]">
          <p className="text-[9px] font-bold text-muted-foreground mb-1 uppercase tracking-wider">Daily Avg</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold">{todayInsight?.avg_temperature?.toFixed(1) ?? "--"}</h2>
            <span className="text-[10px] font-medium text-muted-foreground">°C</span>
          </div>
          <p className="mt-2 text-[9px] font-semibold text-muted-foreground/60 uppercase">Across all logs</p>
        </div>

        
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="bg-card border border-border rounded-[1rem] p-6">
            <h3 className="text-base font-bold mb-6 flex items-center gap-2 tracking-tight">
              <BarChart3 className="w-4 h-4 text-primary" />
              Live Temperature Trend
            </h3>
            <SensorChart 
              data={data} 
              dataKeys={["avg_temperature", "max_temperature"]}
              colors={["#3b82f6", "#93c5fd"]}
              unit="°C" 
              range={3} 
              step={0.2}
              timeRange={timeRange}
            />
          </div>
        </div>

        <div className="space-y-6">     
          <section className="bg-[radial-gradient(circle_at_bottom_right,#d6eaf8_0%,#ffffff_100%)]  border border-border rounded-[1rem] p-6 h-full">
            <h3 className="text-base font-bold mb-6 flex items-center gap-2 tracking-tight">
              <Zap className="w-4 h-4 text-primary" />
             Quick Insights
            </h3>
            <div className="space-y-3">
              {insights.map((insight: string, i: number) => (
                <div key={i} className="group relative p-4 bg-secondary/20 rounded-[1rem] border border-border/50 hover:bg-secondary/30 transition-all">
                  <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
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
