import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "temperature";
  const limit = parseInt(searchParams.get("limit") || "20");

  let selectStr = "created_at";
  if (type === "temperature") selectStr += ", avg_temperature as temperature";
  else if (type === "humidity") selectStr += ", avg_humidity as humidity";
  else if (type === "gas") selectStr += ", avg_gas as gas";

  const { data, error } = await supabase
    .from("sensor_logs")
    .select(selectStr)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data.reverse());
}

export async function POST(req: Request) {

  try {

    const body = await req.json();

    const {
      avg_temperature,
      max_temperature,
      avg_humidity,
      max_humidity,
      avg_gas,
      max_gas,
    } = body;

    const { error } = await supabase
      .from("sensor_logs")
      .insert([
        {
          avg_temperature,
          max_temperature,
          avg_humidity,
          max_humidity,
          avg_gas,
          max_gas,
        },
      ]);

    if (error) {
      console.error(error);

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
    });

  } catch (err) {

    console.error(err);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}