"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Thermometer, Droplets, Wind, Activity, MapPin, ChevronDown, HeartPulse, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
  { icon: Home, label: "Overview", href: "/" },
  { icon: Thermometer, label: "Temperature", href: "/temperature" },
  { icon: Droplets, label: "Humidity", href: "/humidity" },
  { icon: Wind, label: "Gas", href: "/gas" },
  { icon: Activity, label: "Motion", href: "/motion" },
  { icon: HeartPulse, label: "Safety", href: "/fall-detector" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="h-13 bg-background/50 backdrop-blur-md sticky top-0 z-50 px-8 flex items-center justify-between">
      <div className="flex-1 flex justify-start">
        <Link href="/" className="flex items-center gap-3">
          <h1 className="text-[18px] font-bold tracking-tight hidden lg:block">VanguardSense</h1>
        </Link>
      </div>

      <nav className="flex items-center gap-6 justify-center h-full">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
               
                "flex items-center gap-2 h-full px-1 border-b-2 transition-all duration-200 group whitespace-nowrap text-[13px] font-medium relative top-[1px]",
                isActive
                  ? "border-primary text-primary" 
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/50" 
              )}
            >
              <item.icon 
                className={cn(
                  "w-4 h-4 transition-transform bottom-0.5 relative", 
                  !isActive && "group-hover:scale-110"
                )} 
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex-1 flex justify-end items-center gap-3">
        <Link 
          href="/notifications" 
          className={cn(
            "p-2.5 rounded-xl transition-all duration-200 relative group",
            pathname === "/notifications" ? "bg-primary/10 text-primary" : "bg-secondary hover:bg-secondary/80 text-muted-foreground hover:text-foreground"
          )}
        >
          <Bell className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          {/* Badge indicator - can be dynamic later */}
          <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-background" />
        </Link>
        <button className="flex items-center gap-2 bg-secondary px-4 py-2 rounded-xl text-[14px] font-medium hover:bg-secondary/80 transition-colors">
          <MapPin className="w-4 h-4 text-primary" />
          <span className="hidden sm:inline">Living Room</span>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </header>
  );
}