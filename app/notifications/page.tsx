"use client";

import { useEffect, useState, useCallback } from "react";
import { Bell, AlertTriangle, CheckCircle2, ArrowLeft, Clock } from "lucide-react";
import Link from "next/link";
import { getPersonalSafetyLogs } from "@/app/actions";
import { cn } from "@/lib/utils";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    try {
      const logs = await getPersonalSafetyLogs("all");
      setNotifications(logs);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 5000); 
    return () => clearInterval(interval);
  }, [loadNotifications]);

  return (
    <div className="max-w-8xl mx-auto space-y-6 pb-10">
      <div className="flex items-center">
        <div className="bg-primary/10 p-5 py-4 rounded-[1rem] flex flex-col md:flex-row md:items-center gap-4 w-full">
          <Bell className="w-7 h-7 text-base"/>
          <h1 className="text-[18px] font-bold tracking-tight">Notifications</h1>
      </div>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-muted-foreground">Loading history...</p>
          </div>
        ) : notifications.length > 0 ? (
          notifications.map((notif) => (
            <div 
              key={notif.id} 
              className={cn(
                "group relative p-5 rounded-[1rem] border transition-all duration-300 bg-card hover:shadow-md",
                notif.type === 'alert' ? "border-rose-500/20 hover:border-rose-500/40" : "border-border hover:border-primary/40"
              )}
            >
              <div className="flex gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center shrink-0",
                  notif.color
                )}>
                  {notif.iconName === 'AlertTriangle' && <AlertTriangle className="w-6 h-6" />}
                  {notif.iconName === 'CheckCircle2' && <CheckCircle2 className="w-6 h-6" />}
                  {notif.iconName === 'Bell' && <Bell className="w-6 h-6" />}
                </div>
                
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className={cn(
                      "font-bold text-base",
                      notif.type === 'alert' ? "text-rose-600" : "text-foreground"
                    )}>
                      {notif.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-muted-foreground font-mono text-[11px] font-semibold bg-secondary/50 px-2.5 py-1 rounded-full">
                      <Clock className="w-3 h-3" />
                      {notif.time}
                    </div>
                  </div>
                  <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                    {notif.message}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center border-2 border-dashed rounded-[1rem] border-border">
            <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground font-medium">No notifications found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
