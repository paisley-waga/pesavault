import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

// Simple limit for development: resets when the server restarts.
const attempts = new Map<string, { count: number; until: number }>();
const dummyHash = hashPassword("not-a-real-password");

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") return fail("Not available", 404);

  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password || password.length > 128) return fail("Email and password are required", 400);

  const now = Date.now();
  const record = attempts.get(email);
  const active = record && record.until > now ? record : { count: 0, until: now + 15 * 60_000 };
  if (active.count >= 5) return fail("Too many attempts, try again later", 429);
  active.count += 1;
  attempts.set(email, active);

  const user = await prisma.user.findUnique({ where: { email } });
  const valid = await verifyPassword(password, user?.passwordHash ?? (await dummyHash));
  if (!user?.passwordHash || !valid) return fail("Wrong email or password", 401);

  attempts.delete(email);
  await createSession(user.id);
  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } });
}
