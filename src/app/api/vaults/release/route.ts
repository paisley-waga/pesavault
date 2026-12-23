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
  const { vaultId, idempotencyKey } = body ?? {};
  if (typeof vaultId !== "string" || typeof idempotencyKey !== "string" || !idempotencyKey) {
    return fail("vaultId and idempotencyKey are required", 400);
  }

  const findPrevious = () =>
    prisma.transaction.findFirst({ where: { idempotencyKey, wallet: { userId: session.id } } });

  const replay = (tx: { type: string; vaultId: string | null; id: string }) =>
    tx.type === "VAULT_RELEASE" && tx.vaultId === vaultId
      ? NextResponse.json({ success: true, replayed: true, transactionId: tx.id })
      : fail("This key was used for a different request", 409);

  const previous = await findPrevious();
  if (previous) return replay(previous);

  try {
    const result = await prisma.$transaction(async (db) => {
      const vault = await db.vault.findFirst({
        where: { id: vaultId, status: "ACTIVE", userId: session.id },
        include: { user: { include: { wallet: true } } },
      });
      const wallet = vault?.user.wallet;
      if (!vault || !wallet) throw new Error("Vault not found");
      if (vault.lockedUntil && vault.lockedUntil > new Date()) throw new Error("Vault is still locked");
      if (vault.balance <= BigInt(0)) throw new Error("Nothing to unlock");

      // Only succeeds if the balance has not changed since we read it.
      const emptied = await db.vault.updateMany({
        where: { id: vault.id, balance: vault.balance },
        data: { balance: BigInt(0) },
      });
      if (emptied.count !== 1) throw new Error("Vault changed, try again");

      await db.wallet.update({
        where: { id: wallet.id },
        data: { balance: { increment: vault.balance } },
      });

      return db.transaction.create({
        data: {
          walletId: wallet.id,
          vaultId: vault.id,
          type: "VAULT_RELEASE",
          status: "COMPLETED",
          amount: vault.balance,
          idempotencyKey,
        },
      });
    });

    return NextResponse.json({ success: true, replayed: false, transactionId: result.id });
  } catch (error) {
    const done = await findPrevious();
    if (done) return replay(done);

    const message = error instanceof Error ? error.message : "";
    if (message === "Vault not found") return fail(message, 404);
    if (["Vault is still locked", "Nothing to unlock", "Vault changed, try again"].includes(message)) {
      return fail(message, 409);
    }

    console.error("Vault release failed:", error);
    return fail("Release failed", 500);
  }
}
