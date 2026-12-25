import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";
import { allow, clientIp } from "@/lib/rate-limit";
import { hashPassword } from "@/lib/password";

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  // Off in production until there is a hosted database and rate limiting.
  if (process.env.NODE_ENV === "production") return fail("Not available", 404);

  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Enter a valid email", 400);
  }
  if (!name || name.length > 60) return fail("Name must be 1 to 60 characters", 400);
  if (password.length < 10 || password.length > 128) {
    return fail("Password must be 10 to 128 characters", 400);
  }

  if (!(await allow(`register:${clientIp(request)}`, 5, 3600))) {
    return fail("Too many sign-ups, try again later", 429);
  }

  try {
    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: await hashPassword(password),
        wallet: { create: {} },
      },
      select: { id: true, email: true, name: true },
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return fail("That email is already registered", 409);
    }
    console.error("Registration failed:", error);
    return fail("Registration failed", 500);
  }
}
