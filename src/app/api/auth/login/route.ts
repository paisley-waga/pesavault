import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { allow, clientIp } from "@/lib/rate-limit";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

const dummyHash = hashPassword("not-a-real-password");

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") return fail("Not available", 404);

  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password || password.length > 128) return fail("Email and password are required", 400);

  if (!(await allow(`login-ip:${clientIp(request)}`, 30, 900)) || !(await allow(`login:${email}`, 5, 900))) {
    return fail("Too many attempts, try again later", 429);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const valid = await verifyPassword(password, user?.passwordHash ?? (await dummyHash));
  if (!user?.passwordHash || !valid) return fail("Wrong email or password", 401);

  await prisma.rateLimit.deleteMany({ where: { key: `login:${email}` } });
  await createSession(user.id);
  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } });
}
