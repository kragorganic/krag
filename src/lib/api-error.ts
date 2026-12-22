import { NextResponse } from "next/server";
import { AccessError } from "./auth";

export function apiError(error: unknown, fallback: string) {
  const denied = error instanceof AccessError;
  return NextResponse.json(
    { success: false, message: denied ? error.message : fallback },
    { status: denied ? error.status : 500 }
  );
}
