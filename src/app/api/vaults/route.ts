import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


// Temporary: reads the test user until login exists.
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  const vaults = await prisma.vault.findMany({
    where: { user: { email: "test@pesavault.com" } },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    vaults: vaults.map((v) => ({
      id: v.id,
      name: v.name,
      status: v.status,
      balanceCents: v.balance.toString(),
      targetCents: v.target?.toString() ?? null,
    })),
  });
}
