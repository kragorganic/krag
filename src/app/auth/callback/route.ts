import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { startSession } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const failure = new URL("/login", origin);
  failure.searchParams.set("error", "Invalid or expired link. Please sign in again.");

  try {
    const supabase = await createClient();
    const result = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : tokenHash && (type === "email" || type === "signup" || type === "magiclink")
        ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
        : null;
    if (!result || result.error) return NextResponse.redirect(failure);

    const user = await startSession(result.data.user);
    if (!user) return NextResponse.redirect(failure);
    const path = user.role === "ADMIN" ? "/admin" : "/account/orders";
    return NextResponse.redirect(new URL(path, origin));
  } catch {
    failure.searchParams.set("error", "Sign-in is temporarily unavailable.");
    return NextResponse.redirect(failure);
  }
}
