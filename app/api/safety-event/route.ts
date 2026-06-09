import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { device_id, event_type, severity, message, data } = body;

    if (!device_id || !event_type || !severity) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("personal_safety_events")
      .insert([
        {
          device_id,
          event_type,
          severity,
          message: message || "",
          raw_data: data || {},
        },
      ]);

    if (error) {
      console.error("Error inserting safety event:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Event recorded" });
  } catch (error) {
    console.error("API Route Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
