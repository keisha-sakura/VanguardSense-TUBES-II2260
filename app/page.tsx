"use client";

import { useEffect, useState, useCallback } from "react";
import { 
  Thermometer, Droplets, Wind, Activity, 
  CheckCircle2, AlertCircle, ShieldCheck, 
  ShieldAlert, Zap, Clock, BarChart3, HeartPulse 
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { getDashboardData, getPersonalSafetyLogs } from "./actions";

export default function Home() {
  const [data, setData] = useState<any>(null);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  const loadData = useCallback(async () => {
    try {
      const [dashboardData, safetyLogs] = await Promise.all([
        getDashboardData(),
        getPersonalSafetyLogs("all")
      ]);

      setData({ ...dashboardData, latestSafety: safetyLogs[0] });

      setLastUpdated(
        dashboardData?.latest?.created_at ||
        dashboardData?.currentStatus?.created_at ||
        ""
      );

    } catch (err) {
      console.error("Failed to fetch dashboard data", err);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 1500); 
    return () => clearInterval(interval);
  }, [loadData]);

  const { latest, analytics, todayInsight, prevInsight, peakMotion, sparkline, latestSafety } = data || {};

  const getStatusConfig = () => {
    if (!analytics) return { color: "text-muted-foreground", icon: Activity, bg: "bg-secondary" };
    switch (analytics.status) {
      case "SAFE": return { color: "text-emerald-500", icon: ShieldCheck, bg: "bg-[linear-gradient(to_right,#3a82b8,#5a9fd4,#7ab8e8)]" };
      case "WARNING": return { color: "text-amber-500", icon: AlertCircle, bg: "bg-[linear-gradient(to_right,#991b1b,#dc2626,#ef4444)]" };
      case "DANGER": return { color: "text-red-500", icon: ShieldAlert, bg: "bg-[linear-gradient(to_right,#1e5f96,#3a7db5,#5a9fd4)]" };
      default: return { color: "text-primary", icon: CheckCircle2, bg: "bg-primary" };
    }
  };

  const statusConfig = getStatusConfig();

  const getQuickInsights = () => {
    const insights = [];
    if (latest) {
        // Temperature Insight
        if (latest.avg_temperature > 30) insights.push(`Current temperature is ${latest.avg_temperature}°C, which is quite high. Ensure proper ventilation.`);
        else if (latest.avg_temperature < 20) insights.push(`Current temperature is ${latest.avg_temperature}°C, which is a bit low. Consider turning on the heater.`);
        else insights.push(`Current temperature is ${latest.avg_temperature}°C, currently safe and stable.`);

        // Humidity Insight
        if (latest.avg_humidity > 70) insights.push(`Current humidity is ${latest.avg_humidity}%, which is too high. Consider using a dehumidifier.`);
        else if (latest.avg_humidity < 30) insights.push(`Current humidity is ${latest.avg_humidity}%, which is too low. Consider using a humidifier.`);
        else insights.push(`Current humidity is ${latest.avg_humidity}%, currently in the ideal range.`);

        // Gas Insight
        if (latest.avg_gas > 300) insights.push(`Current gas level is ${latest.avg_gas} ppm. Caution is advised, ensure good air circulation.`);
        else insights.push(`Current gas level is ${latest.avg_gas} ppm, which is safe.`);
    }

    if (analytics?.anomalies) {
        analytics.anomalies.forEach((a: string) => insights.push(a));
    }
    
    return insights;
  };

  const insights = getQuickInsights();

  function cn(...classes: any[]) {
    return classes.filter(Boolean).join(" ");
  }

  return (
    <>
      <div className="max-w-8xl mx-auto space-y-6">
      <section className={cn(
        "relative overflow-hidden p-6 rounded-[1rem] text-white transition-all duration-500",
        statusConfig.bg
      )}>
        <div className="relative z-10 flex flex-col md:flex-row justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="bg-white/20 p-4 rounded-[1rem] backdrop-blur-md">
              <statusConfig.icon className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h2 className="text-[22px] font-bold tracking-tight">Your environment's status is {analytics?.status || "Analyzing..."}!</h2>
                
              </div>
              <p className="text-base font-normal text-white/90 max-w-2xl leading-tight">{analytics?.summary || "VanguardSense is processing your home data..."}</p>
            </div>
          </div>
          <div className="text-right flex flex-col items-center justify-center text-center h-full">
            <div>
              <p className="text-[9px] text-white/70 font-semibold uppercase tracking-widest">Last Updated</p>
              <p className="font-mono font-bold text-[16px]">
                {lastUpdated
                  ? new Date(lastUpdated).toLocaleString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })
                  : "--"}
              </p>
            </div>
            {analytics?.anomalies && analytics.anomalies.length > 0 && (
              <div className="mt-2 inline-flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-[1rem] backdrop-blur-sm border border-white/20">
                <AlertCircle className="w-3.5 h-3.5 text-white" />
                <span className="text-[10px] font-semibold">{analytics.anomalies.length} Anomalies</span>
              </div>
            )}
          </div>
        </div>
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-24 -mt-24 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full -ml-24 -mb-24 blur-3xl" />
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          label="Temperature (Avg)"
          value={latest?.avg_temperature ?? "--"}
          unit="°C"
          icon={Thermometer}
          color="blue"
          href="/temperature"
          status={latest?.avg_temperature > 30 ? "WARNING" : "SAFE"}
          sparklineData={sparkline?.temperature}
          yDomain={[15, 35]}
        />
        <StatCard
          label="Humidity (Avg)"
          value={latest?.avg_humidity ?? "--"}
          unit="%"
          icon={Droplets}
          color="green"
          href="/humidity"
          status={latest?.avg_humidity > 70 ? "WARNING" : "SAFE"}
          sparklineData={sparkline?.humidity}
          yDomain={[30, 80]}
        />
        <StatCard
          label="Gas Level (Avg)"
          value={latest?.avg_gas ?? "--"}
          unit="ppm"
          icon={Wind}
          color="orange"
          href="/gas"
          status={latest?.avg_gas > 500 ? "DANGER" : latest?.avg_gas > 300 ? "WARNING" : "SAFE"}
          sparklineData={sparkline?.gas}
          yDomain={['auto', 'auto']}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-card border border-border rounded-[1rem] py-4 px-6">
            <h3 className="text-base font-bold mb-6 flex items-center gap-2 tracking-tight">
              Motion Analytics
            </h3>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 bg-purple-500/5 p-5 rounded-[1rem] border border-purple-500/10 flex items-center gap-4">
                <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-700",
                    (data?.latestMotion?.detected_at && (new Date().getTime() - new Date(data.latestMotion.detected_at).getTime() < 60000)) ? "bg-purple-100 text-purple-600" : "bg-secondary text-muted-foreground"
                )}>
                  <Activity className={cn("w-6 h-6", (data?.latestMotion?.detected_at && (new Date().getTime() - new Date(data.latestMotion.detected_at).getTime() < 60000)) && "animate-pulse")} />
                </div>
                <div>
                  <p className="text-[9px] font-bold text-purple-600 mb-1 uppercase tracking-widest">Live Detection</p>
                  <p className="text-sm font-bold text-purple-700">
                    {(data?.latestMotion?.detected_at && (new Date().getTime() - new Date(data.latestMotion.detected_at).getTime() < 60000)) ? "Motion Active" : "No Activity"}
                  </p>
                </div>
              </div>
              <div className="flex-1 bg-secondary/30 p-5 rounded-[1rem] border border-border/50">
                <p className="text-[9px] font-bold text-muted-foreground mb-1 uppercase tracking-widest">Peak Activity Hour</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-purple-600">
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
                  </span>
                </div>
                <p className="text-[9px] font-semibold text-muted-foreground mt-1">{peakMotion?.motion_count || 0} detections today</p>
              </div>
            </div>
          </section>

          <section className="bg-card border border-border rounded-[1rem] p-6">
            <h3 className="text-base font-bold mb-6 flex items-center gap-2 tracking-tight">
              Latest Safety Activity
            </h3>
            {latestSafety ? (
                <div className="p-4 rounded-[1rem] border border-border bg-secondary/30 flex items-start gap-3">
                    <AlertCircle className="w-11 h-11 text-muted-foreground  pt-3" />
                    <div>
                        <p className="text-sm font-bold text-foreground">{latestSafety.title}</p>
                        <p className="text-[13px] font-semibold text-foreground mt-0.5">{latestSafety.message}</p>
                        <p className="text-[11px] font-semibold text-muted-foreground mt-2 font-mono">
                          {latestSafety.time}
                        </p>
                    </div>
                </div>
            ) : <p className="text-[10px] text-muted-foreground italic">No safety activity logged.</p>}
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-[radial-gradient(circle_at_bottom_right,#5a9fd4_0%,#ffffff_100%)] border border-border rounded-[1rem] p-6 h-full">
            <h3 className="text-base font-bold mb-6 flex items-center gap-2 tracking-tight">
              <Zap className="w-4 h-4 text-amber-500" />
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
    </>
    );
    }
