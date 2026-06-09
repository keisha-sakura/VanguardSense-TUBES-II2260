"use server";

import { supabase } from "@/lib/supabase";
import { calculateAnalytics } from "@/lib/analytics";

/**
 * Checks for abnormal sensor values and logs them to personal_safety_events
 * if no similar notification has been sent recently.
 */
async function checkAndGenerateNotifications(latest: any) {
  const { avg_temperature, avg_humidity, avg_gas } = latest;
  
  const checks = [
    {
      condition: avg_temperature > 35,
      type: "HIGH_TEMPERATURE",
      severity: "WARNING",
      message: `Extreme heat detected: ${avg_temperature.toFixed(1)}°C. Please check ventilation.`
    },
    {
      condition: avg_gas > 700,
      type: "GAS_HAZARD",
      severity: "CRITICAL",
      message: `Dangerous gas levels detected: ${avg_gas.toFixed(0)} ppm. Immediate action required!`
    },
    {
      condition: avg_humidity > 80,
      type: "HIGH_HUMIDITY",
      severity: "INFO",
      message: `High humidity detected: ${avg_humidity.toFixed(1)}%. Risk of mold growth.`
    },
    {
      condition: avg_humidity < 30,
      type: "LOW_HUMIDITY",
      severity: "INFO",
      message: `Low humidity detected: ${avg_humidity.toFixed(1)}%. Air is too dry.`
    }
  ];

  for (const check of checks) {
    if (check.condition) {
      const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
      
      const { data: existing } = await supabase
        .from("personal_safety_events")
        .select("id")
        .eq("event_type", check.type)
        .gte("created_at", fifteenMinutesAgo)
        .limit(1);

      if (!existing || existing.length === 0) {
        await supabase.from("personal_safety_events").insert({
          event_type: check.type,
          severity: check.severity,
          message: check.message,
          created_at: new Date().toISOString()
        });
      }
    }
  }
}

export async function getDashboardData() {
  const today = new Date();
  const todayStr = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

  const { data: latest } = await supabase
    .from("current_environment_status")
    .select("*")
    .single();

  if (latest) {
    await checkAndGenerateNotifications(latest);
  }

  const { data: insight } = await supabase
    .from("daily_insights")
    .select("*")
    .order("day", { ascending: false })
    .limit(2);

  const { data: motionPerHour } = await supabase
    .from("motion_per_hour")
    .select("*")
    .eq("day", todayStr);

  const analytics = calculateAnalytics(
    insight?.[0] || {},
    motionPerHour ?? []
  );

  const { data: comfort } = await supabase
    .from("comfort_statistics")
    .select("*")
    .eq("day", todayStr)
    .single();

  const { data: peakMotion } = await supabase
    .from("peak_motion_hour")
    .select("*")
    .eq("day", todayStr)
    .single();

  const { data: latestMotion } = await supabase
    .from("motion_events")
    .select("detected_at")
    .order("detected_at", { ascending: false })
    .limit(1)
    .single();

  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

  const { data: sparklineRaw } = await supabase
    .from("sensor_logs")
    .select("created_at, avg_temperature, avg_humidity, avg_gas")
    .gte("created_at", tenMinutesAgo.toISOString())
    .order("created_at", { ascending: true })
    .limit(30);

  const sparkline = {
    temperature: (sparklineRaw ?? []).map(d => ({ value: d.avg_temperature })).filter(d => d.value !== null),
    humidity: (sparklineRaw ?? []).map(d => ({ value: d.avg_humidity })).filter(d => d.value !== null),
    gas: (sparklineRaw ?? []).map(d => ({ value: d.avg_gas })).filter(d => d.value !== null),
  };

  return {
    latest,
    latestMotion,
    analytics,
    todayInsight: insight?.[0],
    prevInsight: insight?.[1],
    comfort,
    peakMotion,
    sparkline,
  };
}

export async function getSensorData(types: string | string[], range: string = "10m") {
  const now = new Date();
  const typeArr = Array.isArray(types) ? types : [types];
  const selectClause = typeArr.join(", ");
  
  let query = supabase.from("sensor_logs").select(`created_at, ${selectClause}`);

  if (range === "10m") {
    const tenMinsAgo = new Date(now.getTime() - 10 * 60 * 1000).toISOString();
    query = query.gte("created_at", tenMinsAgo);
  } else if (range === "3h") {
    const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString();
    query = query.gte("created_at", threeHoursAgo);
  } else if (range === "1d") {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    query = query.gte("created_at", startOfDay.toISOString());
  } else if (range === "1w") {
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    query = query.gte("created_at", sevenDaysAgo.toISOString());
  } else if (range === "1m") {
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    query = query.gte("created_at", thirtyDaysAgo.toISOString());
  }

  const { data, error } = await query.order("created_at", { ascending: false }).limit(range === "1m" ? 5000 : 2000);

  if (error) {
    console.error("Supabase Error:", error);
    return [];
  }

  let processedData = data.reverse();

  if (range === "1w" || range === "1m") {
    const dailyMap: Record<string, any> = {};
    const typeArr = Array.isArray(types) ? types : [types];
    
    processedData.forEach((item: any) => {
      const d = new Date(item.created_at);
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (!dailyMap[dateKey]) {
        dailyMap[dateKey] = { created_at: dateKey };
        typeArr.forEach(t => dailyMap[dateKey][t] = { sum: 0, count: 0 });
      }
      typeArr.forEach(t => {
        if (item[t] !== null) {
          dailyMap[dateKey][t].sum += item[t];
          dailyMap[dateKey][t].count += 1;
        }
      });
    });

    processedData = Object.values(dailyMap)
      .map(group => {
        const entry: any = { created_at: group.created_at };
        typeArr.forEach(t => {
          entry[t] = group[t].count > 0 ? group[t].sum / group[t].count : null;
        });
        return entry;
      })
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
    
    const daysToKeep = range === "1w" ? 7 : 30;
    processedData = processedData.slice(-daysToKeep);
  }

  return processedData;
}

export async function getMotionLogs(range: string = "3h") {
  const now = new Date();
  
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const { data, error } = await supabase
    .from("motion_per_hour")
    .select("*")
    .gte("day", thirtyDaysAgo.toISOString().split('T')[0])
    .order("day", { ascending: false })
    .order("hour", { ascending: false });
  
  if (error) {
    console.error("Error fetching motion logs:", error);
    return [];
  }

  if (range === "all") return data || [];

  const filteredData = (data || []).filter((row: any) => {
    const rowDate = new Date(`${row.day}T${String(row.hour).padStart(2, '0')}:00:00`);
    
    if (range === "3h") {
        return rowDate >= new Date(now.getTime() - 3 * 60 * 60 * 1000);
    } else if (range === "1d") {
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);
        return rowDate >= startOfDay;
    } else if (range === "1w") {
        return rowDate >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (range === "1m") {
        return true; 
    }
    return true;
  });

  return filteredData;
}

export async function getPersonalSafetyLogs(range: string = "3h") {
  let query = supabase
    .from("personal_safety_events")
    .select("*")
    .order("created_at", { ascending: false });

  const now = new Date();
  
  if (range !== "all") {
    let timeFilter = new Date();
    if (range === "10m") timeFilter = new Date(now.getTime() - 10 * 60 * 1000);
    else if (range === "3h") timeFilter = new Date(now.getTime() - 3 * 60 * 60 * 1000);
    else if (range === "1d") {
        timeFilter = new Date();
        timeFilter.setHours(0, 0, 0, 0);
    }
    else if (range === "1w") timeFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    query = query.gte("created_at", timeFilter.toISOString());
  }

  const { data, error } = await query;
  
  if (error) {
    console.error("Error fetching safety logs:", error);
    return [];
  }
  return (data || []).map(log => {
    const severity = (log.severity || "INFO").toUpperCase();
    
    let color = "text-blue-500 bg-blue-50";
    let iconName = "Bell";

    if (severity === "CRITICAL") {
      color = "text-rose-500 bg-rose-50";
      iconName = "AlertTriangle";
    } else if (severity === "WARNING") {
      color = "text-amber-500 bg-amber-50";
      iconName = "AlertTriangle";
    } else if (severity === "SAFE") {
      color = "text-emerald-700 bg-emerald-100 border-emerald-500/20";
      iconName = "CheckCircle2";
    }

    return {
      id: log.id,
      type: severity === "CRITICAL" ? "alert" : "info",
      title: log.event_type,
      message: log.message,
      time: log.created_at ? new Date(log.created_at).toLocaleString() : "Unknown Date",
      iconName: iconName,
      color: color,
    };
  });
}
