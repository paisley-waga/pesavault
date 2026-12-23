import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import type { Transaction } from "@/lib/types";

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

const dateFormat = new Intl.DateTimeFormat("en-KE", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Nairobi",
});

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

  const transactions: Transaction[] = rows.map((row) => {
    const incoming = row.type === "DEPOSIT" || row.type === "VAULT_RELEASE";
    const action =
      row.type === "VAULT_DEPOSIT" ? "Locked" :
      row.type === "VAULT_RELEASE" ? "Unlocked" :
      incoming ? "Received" : "Sent";
    const reference = row.reference ?? "PV" + row.id.slice(-8).toUpperCase();
    return {
      id: row.id,
      title: row.vault ? `${action}: ${row.vault.name}` : row.description ?? action,
      subtitle: `${row.vault?.lockLabel ?? "Wallet"} · ${reference}`,
      amountKes: Number(row.amount) / 100,
      direction: incoming ? "in" : "out",
      channel: "M-Pesa",
      category: "transfer",
      reference,
      timestamp: dateFormat.format(row.createdAt),
    };
  });

  return NextResponse.json({ transactions });
}
