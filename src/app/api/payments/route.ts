import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { parsePayment } from "@/lib/payment";
import { toView } from "@/lib/tx-view";

const CHANNELS = { mpesa: "M-Pesa", till: "Buy Goods Till", paybill: "Paybill" } as const;

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

// Simulated payment: no real money or M-Pesa call.
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") return fail("Not available", 404);
  const session = await getSessionUser();
  if (!session) return fail("Not logged in", 401);

  const body = await request.json().catch(() => null);
  const idempotencyKey = body?.idempotencyKey;
  if (typeof idempotencyKey !== "string" || !idempotencyKey) return fail("idempotencyKey is required", 400);

  let payment: ReturnType<typeof parsePayment>;
  try {
    payment = parsePayment(body);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Invalid payment", 400);
  }
  const amount = BigInt(payment.amountCents);
  const channel = CHANNELS[payment.mode];

  const findPrevious = () =>
    prisma.transaction.findFirst({ where: { idempotencyKey, wallet: { userId: session.id } } });

  const replay = (row: NonNullable<Awaited<ReturnType<typeof findPrevious>>>) =>
    row.type === "TRANSFER" && row.amount === amount && row.channel === channel &&
    row.recipientNumber === payment.recipientNumber && row.accountNumber === payment.accountNumber
      ? NextResponse.json({ transaction: toView(row), replayed: true })
      : fail("This key was used for a different request", 409);

  const previous = await findPrevious();
  if (previous) return replay(previous);

  try {
    const row = await prisma.$transaction(async (db) => {
      const wallet = await db.wallet.findUnique({ where: { userId: session.id } });
      if (!wallet) throw new Error("Wallet not found");

      // The database checks the balance; the browser's figure is never used.
      const debit = await db.wallet.updateMany({
        where: { id: wallet.id, balance: { gte: amount } },
        data: { balance: { decrement: amount } },
      });
      if (debit.count !== 1) throw new Error("Insufficient balance");

      return db.transaction.create({
        data: {
          walletId: wallet.id,
          type: "TRANSFER",
          status: "COMPLETED",
          amount,
          idempotencyKey,
          channel,
          reference: "PV" + randomBytes(4).toString("hex").toUpperCase(),
          description: payment.recipientName,
          recipientName: payment.recipientName,
          recipientNumber: payment.recipientNumber,
          accountNumber: payment.accountNumber,
        },
      });
    });
    return NextResponse.json({ transaction: toView(row), replayed: false }, { status: 201 });
  } catch (error) {
    const done = await findPrevious();
    if (done) return replay(done);

    const message = error instanceof Error ? error.message : "";
    if (message === "Insufficient balance") return fail(message, 400);
    if (message === "Wallet not found") return fail(message, 404);
    console.error("Payment failed:", error);
    return fail("Payment failed", 500);
  }
}
