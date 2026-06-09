import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { calculateAnalytics } from "@/lib/analytics";

export async function GET() {

  const { data: insight } =
    await supabase
      .from("daily_insights")
      .select("*")
      .order("day", {
        ascending: false,
      })
      .limit(1)
      .single();

  const { data: motion } =
    await supabase
      .from("motion_per_hour")
      .select("*");

  const analytics =
    calculateAnalytics(
      insight,
      motion ?? []
    );

  return NextResponse.json(
    analytics
  );
}