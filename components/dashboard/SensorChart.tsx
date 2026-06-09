"use client";

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";

interface SensorDataPoint {
  created_at: string;
  [key: string]: string | number;
}

interface SensorChartProps {
  data: SensorDataPoint[];
  dataKeys: string[];
  colors: string[];
  unit?: string;
  range?: number;
  step?: number;
  timeRange?: "10m" | "1d" | "1w" | "1m";
}

export function SensorChart({ data, dataKeys, colors, unit, range = 5, step = 0.5, timeRange = "10m" }: SensorChartProps) {
  const generateTicks = () => {
    if (!data || data.length === 0) return [];
    
    let allValues: number[] = [];
    dataKeys.forEach(key => {
        const values = data.map(d => Number(d[key])).filter(v => !isNaN(v));
        allValues = [...allValues, ...values];
    });

    if (allValues.length === 0) return [];
    
    const min = Math.min(...allValues);
    const max = Math.max(...allValues);
    
    const start = Math.floor((min - (range / 2)) * (1/step)) / (1/step);
    const end = Math.ceil((max + (range / 2)) * (1/step)) / (1/step);
    
    const ticks = [];
    for (let i = start; i <= end; i += step) {
      ticks.push(Number(i.toFixed(1)));
    }
    return ticks;
  };

  const customTicks = generateTicks();

  const formatXAxis = (time: string) => {
    const date = new Date(time);
    if (timeRange === "10m" || timeRange === "1d") {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="h-[400px] min-h-[400px] w-full mt-6 bg-card pr-6 py-6 overflow-hidden">
      <ResponsiveContainer width="100%" height="100%" minHeight={300}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            {colors.map((color, index) => (
              <linearGradient key={index} id={`colorValue${index}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.6} />
                <stop offset="95%" stopColor={color} stopOpacity={0.1} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
          <XAxis 
            dataKey="created_at" 
            tickFormatter={formatXAxis}
            stroke="#94a3b8"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            minTickGap={30}
          />
          <YAxis 
            stroke="#94a3b8"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value.toFixed(1)}${unit || ''}`}
            domain={customTicks.length > 0 ? [customTicks[0], customTicks[customTicks.length - 1]] : [0, 'auto']}
            ticks={customTicks}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#fff', 
              borderRadius: '0.75rem', 
              border: '1px solid #e2e8f0',
              boxShadow: 'none',
              fontSize: '10px',
              fontWeight: '600'
            }}
            labelFormatter={(label) => new Date(label).toLocaleString()}
          />
          <Legend />
          {dataKeys.map((key, index) => (
            <Area 
                key={key}
                type="monotone" 
                dataKey={key} 
                stroke={colors[index]} 
                strokeWidth={2}
                fillOpacity={1} 
                fill={`url(#colorValue${index})`} 
                animationDuration={1500}
                name={
                  key.includes('avg') ? 'Average' : 
                  key.includes('max') ? 'Maximum' : 
                  key
                }
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
