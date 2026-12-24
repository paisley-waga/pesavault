import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { parseTopUp } from "@/lib/payment";

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

// Simulated money in, for demo use only: no real payment is checked.
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") return fail("Not available", 404);
  const session = await getSessionUser();
  if (!session) return fail("Not logged in", 401);

  const body = await request.json().catch(() => null);
  const idempotencyKey = body?.idempotencyKey;
  if (typeof idempotencyKey !== "string" || !idempotencyKey) return fail("idempotencyKey is required", 400);

  let amount: bigint;
  try {
    amount = BigInt(parseTopUp(body.amountCents));
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Invalid amount", 400);
  }

  const findPrevious = () =>
    prisma.transaction.findFirst({ where: { idempotencyKey, wallet: { userId: session.id } } });

  const replay = (row: { type: string; amount: bigint }) =>
    row.type === "DEPOSIT" && row.amount === amount
      ? NextResponse.json({ success: true, replayed: true })
      : fail("This key was used for a different request", 409);

  const previous = await findPrevious();
  if (previous) return replay(previous);

  try {
    await prisma.$transaction(async (db) => {
      const wallet = await db.wallet.update({
        where: { userId: session.id },
        data: { balance: { increment: amount } },
      });
      await db.transaction.create({
        data: {
          walletId: wallet.id,
          type: "DEPOSIT",
          status: "COMPLETED",
          amount,
          idempotencyKey,
          channel: "M-Pesa",
          description: "M-Pesa Wallet Top-Up",
          reference: "PV" + randomBytes(4).toString("hex").toUpperCase(),
        },
      });
    });
    return NextResponse.json({ success: true, replayed: false }, { status: 201 });
  } catch (error) {
    const done = await findPrevious();
    if (done) return replay(done);
    console.error("Top-up failed:", error);
    return fail("Top-up failed", 500);
  }
}
