import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") return fail("Not available", 404);
  const session = await getSessionUser();
  if (!session) return fail("Not logged in", 401);

  const body = await request.json().catch(() => null);
  const { vaultId, amountCents, idempotencyKey } = body ?? {};

  if (typeof vaultId !== "string" || typeof idempotencyKey !== "string" || !idempotencyKey) {
    return fail("vaultId and idempotencyKey are required", 400);
  }
  if (!Number.isSafeInteger(amountCents) || amountCents < 10000) {
    return fail("Minimum lock is KES 100", 400);
  }
  const amount = BigInt(amountCents);

  const findPrevious = () =>
    prisma.transaction.findFirst({ where: { idempotencyKey, wallet: { userId: session.id } } });

  const replay = (tx: { type: string; vaultId: string | null; amount: bigint; id: string }) =>
    tx.type === "VAULT_DEPOSIT" && tx.vaultId === vaultId && tx.amount === amount
      ? NextResponse.json({ success: true, replayed: true, transactionId: tx.id })
      : fail("This key was used for a different request", 409);

  const previous = await findPrevious();
  if (previous) return replay(previous);

  try {
    const result = await prisma.$transaction(async (db) => {
      const user = await db.user.findUnique({
        where: { id: session.id },
        include: { wallet: true },
      });
      if (!user?.wallet) throw new Error("Wallet not found");

      // Only succeeds if the wallet still holds enough.
      const debit = await db.wallet.updateMany({
        where: { id: user.wallet.id, balance: { gte: amount } },
        data: { balance: { decrement: amount } },
      });
      if (debit.count !== 1) throw new Error("Insufficient balance");

      // Only succeeds for this user's active vault.
      const credit = await db.vault.updateMany({
        where: { id: vaultId, userId: user.id, status: "ACTIVE" },
        data: { balance: { increment: amount } },
      });
      if (credit.count !== 1) throw new Error("Vault not found");

      return db.transaction.create({
        data: {
          walletId: user.wallet.id,
          vaultId,
          type: "VAULT_DEPOSIT",
          status: "COMPLETED",
          amount,
          idempotencyKey,
        },
      });
    });

    return NextResponse.json({ success: true, replayed: false, transactionId: result.id });
  } catch (error) {
    const done = await findPrevious();
    if (done) return replay(done);

    const message = error instanceof Error ? error.message : "";
    if (message === "Insufficient balance") return fail(message, 400);
    if (message === "Wallet not found" || message === "Vault not found") return fail(message, 404);

    console.error("Vault deposit failed:", error);
    return fail("Deposit failed", 500);
  }
}
