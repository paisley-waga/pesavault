import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { summarise } from "@/lib/insights";

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

export async function GET() {
  if (process.env.NODE_ENV === "production") return fail("Not available", 404);
  const session = await getSessionUser();
  if (!session) return fail("Not logged in", 401);

  const [rows, vaults] = await Promise.all([
    prisma.transaction.findMany({ where: { wallet: { userId: session.id }, status: "COMPLETED" } }),
    prisma.vault.findMany({ where: { userId: session.id }, orderBy: { createdAt: "asc" } }),
  ]);

  return NextResponse.json({
    ...summarise(rows),
    vaults: vaults.map((v) => ({ id: v.id, name: v.name, cents: Number(v.balance), targetCents: Number(v.target ?? 0) })),
  });
}
