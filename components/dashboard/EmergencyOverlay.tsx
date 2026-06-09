"use client";

import { useEffect, useState, useCallback } from "react";
import { ShieldAlert } from "lucide-react";
import { getPersonalSafetyLogs } from "@/app/actions";

export function EmergencyOverlay() {
  const [safetyStatus, setSafetyStatus] = useState<any>(null);
  const [dismissedAlertId, setDismissedAlertId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const logs = await getPersonalSafetyLogs(1);
      if (logs && logs.length > 0) {
        setSafetyStatus(logs[0]);
      }
    } catch (err) {
      console.error("Failed to fetch safety status", err);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 1500); 
    return () => clearInterval(interval);
  }, [loadData]);

  const isEmergency = safetyStatus && 
                      safetyStatus.severity === 'CRITICAL' && 
                      safetyStatus.event_type !== 'SAFE' && 
                      safetyStatus.id !== dismissedAlertId;

  if (!isEmergency) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-red-600/95 flex flex-col items-center justify-center text-white backdrop-blur-md animate-in fade-in duration-500">
      <div className="absolute inset-0 bg-black/20 animate-pulse pointer-events-none" />
      <ShieldAlert className="w-32 h-32 mb-6 animate-bounce" />
      <h1 className="text-5xl font-black mb-4 uppercase tracking-widest text-center px-4">EMERGENCY ALERT</h1>
      <p className="text-3xl font-bold mb-2 text-center px-4">
        {safetyStatus.event_type === 'SOS' ? 'S.O.S Button Triggered!' : 'Fall Detected!'}
      </p>
      <p className="text-xl opacity-90 mb-10 text-center max-w-lg px-4">{safetyStatus.message}</p>
      <button 
        onClick={() => setDismissedAlertId(safetyStatus.id)}
        className="px-8 py-4 bg-white text-red-600 font-bold rounded-full hover:bg-gray-100 transition-all shadow-xl hover:scale-105 active:scale-95"
      >
        Acknowledge Alert
      </button>
    </div>
  );
}
