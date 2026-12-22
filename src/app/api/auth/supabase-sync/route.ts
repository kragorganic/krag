import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { startSession } from "@/lib/auth";

export async function POST() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    const user = error ? null : await startSession(data.user);
    if (!user) {
      return NextResponse.json({ message: "A verified session is required." }, { status: 401 });
    }
    return NextResponse.json({ success: true, user });
  } catch {
    return NextResponse.json({ message: "Sign-in is temporarily unavailable." }, { status: 503 });
  }
}
