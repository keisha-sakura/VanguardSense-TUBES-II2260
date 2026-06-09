import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST() {

  try {

    const { error } =
      await supabase
        .from("motion_events")
        .insert([{}]);

    if (error) {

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