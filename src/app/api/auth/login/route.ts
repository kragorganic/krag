import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { startSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";

export async function POST(req: Request) {
  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter your email and password." }, { status: 400 });
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
    const user = error ? null : await startSession(data.user);
    if (!user) {
      return NextResponse.json({ message: "Check your credentials and confirm your email before signing in." }, { status: 401 });
    }
    return NextResponse.json({ success: true, user });
  } catch {
    return NextResponse.json({ message: "Sign-in is temporarily unavailable." }, { status: 503 });
  }
}
