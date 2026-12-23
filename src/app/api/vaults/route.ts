import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import type { Vault } from "@/generated/prisma";


const RATES: Record<string, number> = {
  "90-Day MMF Lock": 12.2,
  "6-Month Fixed Vault": 12.6,
  "12-Month Treasury Plus": 13.4,
};

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

const toJson = (v: Vault) => ({
  id: v.id,
  name: v.name,
  status: v.status,
  balanceCents: v.balance.toString(),
  targetCents: v.target?.toString() ?? null,
  apyPercent: v.apyPercent,
  lockLabel: v.lockLabel,
  accent: v.accent,
});

export async function GET() {
  if (process.env.NODE_ENV === "production") return fail("Not available", 404);
  const session = await getSessionUser();
  if (!session) return fail("Not logged in", 401);

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: { wallet: true, vaults: { orderBy: { createdAt: "asc" } } },
  });
  if (!user?.wallet) return fail("Wallet not found", 404);

  return NextResponse.json({
    walletCents: user.wallet.balance.toString(),
    vaults: user.vaults.map(toJson),
  });
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") return fail("Not available", 404);
  const session = await getSessionUser();
  if (!session) return fail("Not logged in", 401);

  const body = await request.json().catch(() => null);
  const { name, targetCents, lockLabel } = body ?? {};
  const cleanName = typeof name === "string" ? name.trim() : "";

  if (!cleanName || cleanName.length > 32) return fail("Name must be 1 to 32 characters", 400);
  if (!Number.isSafeInteger(targetCents) || targetCents < 100000) {
    return fail("Minimum target is KES 1,000", 400);
  }
  if (typeof lockLabel !== "string" || !Object.hasOwn(RATES, lockLabel)) {
    return fail("Unknown lock term", 400);
  }

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: { _count: { select: { vaults: true } } },
  });
  if (!user) return fail("User not found", 404);

  const vault = await prisma.vault.create({
    data: {
      userId: user.id,
      name: cleanName,
      target: BigInt(targetCents),
      lockLabel,
      apyPercent: RATES[lockLabel],
      accent: user._count.vaults % 2 === 0 ? "mint" : "coral",
    },
  });

  return NextResponse.json({ vault: toJson(vault) }, { status: 201 });
}
