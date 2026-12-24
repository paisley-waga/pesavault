import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { toView } from "@/lib/tx-view";

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

export async function GET() {
  if (process.env.NODE_ENV === "production") return fail("Not available", 404);
  const session = await getSessionUser();
  if (!session) return fail("Not logged in", 401);

  const rows = await prisma.transaction.findMany({
    where: { wallet: { userId: session.id }, status: "COMPLETED" },
    include: { vault: { select: { name: true, lockLabel: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ transactions: rows.map(toView) });
}
