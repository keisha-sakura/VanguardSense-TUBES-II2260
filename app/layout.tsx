import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/dashboard/Navbar";
import { EmergencyOverlay } from "@/components/dashboard/EmergencyOverlay";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VanguardSense",
  description: "Modern Home Sensor Monitoring",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased h-full`}>
      <body className="h-full flex flex-col bg-background no-scrollbar">
        <EmergencyOverlay />
        <Navbar />
        <main className="flex-1 overflow-y-auto no-scrollbar">
          <div className="max-w-8xl mx-auto p-8">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
