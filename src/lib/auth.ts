import { cache } from "react";
import { SignJWT, jwtVerify } from "jose";
import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getDb } from "./db";

function secretKey() {
  const key = process.env.JWT_SECRET;
  if (!key || key.length < 32) throw new Error("Set a random JWT_SECRET of at least 32 characters.");
  return new TextEncoder().encode(key);
}

export const AUTH_COOKIE_NAME = "krag_auth_token";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "CUSTOMER";
}

export async function signSessionToken(payload: SessionUser): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

/**
 * Verify JWT token
 */
export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    return {
      id: payload.id as string,
      email: payload.email as string,
      name: payload.name as string,
      role: (payload.role as "ADMIN" | "CUSTOMER") || "CUSTOMER",
    };
  } catch {
    return null;
  }
}

/**
 * Get current session user from cookies in server components/actions/routes
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  try {
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;

    const session = await verifySessionToken(token);
    if (!session) return null;

    // Verify user still exists in DB
    const user = await getDb().user.findUnique({
      where: { id: session.id },
      select: { id: true, email: true, name: true, role: true },
    });

    if (!user || user.email !== session.email) return null;

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role === "ADMIN" && session.role === "ADMIN" && isAdminEmail(user.email) ? "ADMIN" : "CUSTOMER",
    };
  } catch {
    return null;
  }
});

export function isAdminEmail(email?: string | null): boolean {
  const candidate = email?.trim().toLowerCase();
  return !!candidate && (process.env.ADMIN_EMAIL ?? "")
    .split(",").some((entry) => entry.trim().toLowerCase() === candidate);
}

// Only pass users returned by Supabase Auth on the server.
export async function startSession(identity: User | null) {
  const email = identity?.email?.trim().toLowerCase();
  if (!identity?.id || !identity.email_confirmed_at || !email) return null;

  const profile = identity.user_metadata;
  const name = profile?.full_name || profile?.name;
  const role = isAdminEmail(email) ? "ADMIN" : "CUSTOMER";
  const user = await getDb().user.upsert({
    where: { id: identity.id },
    create: {
      id: identity.id,
      email,
      role,
      name: typeof name === "string" && name.trim() ? name.trim().slice(0, 120) : email.split("@")[0],
      phone: typeof profile?.phone === "string" ? profile.phone.slice(0, 32) : identity.phone || null,
    },
    update: { email, role },
    select: { id: true, email: true, name: true },
  });
  const session: SessionUser = { ...user, role };
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, await signSessionToken(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60,
    path: "/",
  });
  return session;
}

export class AccessError extends Error {
  constructor(readonly status: 401 | 403, message: string) {
    super(message);
  }
}

export async function requireAuth(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AccessError(401, "Unauthorized: Please log in to continue.");
  }
  return user;
}

/**
 * Guard for server actions and routes requiring admin permissions
 */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireAuth();
  if (user.role !== "ADMIN" || !isAdminEmail(user.email)) {
    throw new AccessError(403, "Forbidden: Admin access restricted to designated administrator.");
  }
  return user;
}
