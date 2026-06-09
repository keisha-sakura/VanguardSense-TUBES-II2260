import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") || "30s"; 

  let query = supabase.from("sensor_logs").select("*").order("created_at", { ascending: false });

  if (period === "30s") {
    query = query.limit(20);
  } else if (period === "7d") {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    query = query.gte("created_at", sevenDaysAgo.toISOString());
  } else if (period === "30d") {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    query = query.gte("created_at", thirtyDaysAgo.toISOString());
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let results = [...(data || [])].reverse();

  if (period !== "30s" && results.length > 50) {
    const factor = Math.ceil(results.length / 50);
    results = results.filter((_, i) => i % factor === 0);
  }

  return NextResponse.json(results);
}
