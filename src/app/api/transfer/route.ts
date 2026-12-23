import { NextResponse } from "next/server";
import {
  formatCurrentTimestamp,
  formatPhoneDisplay,
  generateMpesaReference,
} from "@/lib/format";
import type { SendMode, Transaction } from "@/lib/types";

interface TransferRequestBody {
  mode?: SendMode;
  recipientName?: string;
  recipientNumber?: string;
  accountNumber?: string;
  amountKes?: number;
  currentBalanceKes?: number;
  idempotencyKey?: string;
}

const processedKeys = new Map<string, Transaction>();
const MAX_SINGLE_TRANSFER_KES = 250_000;
const MIN_SINGLE_TRANSFER_KES = 10;

export async function POST(request: Request) {
  let body: TransferRequestBody;
  try {
    body = (await request.json()) as TransferRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const {
    mode,
    recipientName = "",
    recipientNumber = "",
    accountNumber = "",
    amountKes,
    currentBalanceKes,
    idempotencyKey,
  } = body;

  // 1. Idempotency check (block duplicate submissions)
  if (idempotencyKey && processedKeys.has(idempotencyKey)) {
    const cachedTx = processedKeys.get(idempotencyKey)!;
    return NextResponse.json({
      transaction: cachedTx,
      deduplicated: true,
    });
  }

  // 2. Validate channel mode
  if (mode !== "mpesa" && mode !== "till" && mode !== "paybill") {
    return NextResponse.json(
      { error: "Unsupported payment rail." },
      { status: 400 }
    );
  }

  // 3. Validate destination numbers on server
  const trimmedNumber = recipientNumber.trim();
  const digitsOnly = trimmedNumber.replace(/\D/g, "");
  if (!trimmedNumber) {
    return NextResponse.json(
      { error: "Destination number is required." },
      { status: 400 }
    );
  }
  if (mode === "mpesa" && digitsOnly.length < 9) {
    return NextResponse.json(
      { error: "Server rejected: Invalid Kenyan phone number." },
      { status: 400 }
    );
  }
  if ((mode === "till" || mode === "paybill") && digitsOnly.length < 5) {
    return NextResponse.json(
      { error: "Server rejected: Invalid Till or Paybill number." },
      { status: 400 }
    );
  }
  if (mode === "paybill" && !accountNumber.trim()) {
    return NextResponse.json(
      { error: "Server rejected: Paybill account number is required." },
      { status: 400 }
    );
  }

  // 4. Validate amount, M-Pesa transaction limit, and wallet balance
  if (
    typeof amountKes !== "number" ||
    !Number.isFinite(amountKes) ||
    amountKes < MIN_SINGLE_TRANSFER_KES
  ) {
    return NextResponse.json(
      { error: `Minimum transfer is KES ${MIN_SINGLE_TRANSFER_KES}.00.` },
      { status: 400 }
    );
  }

  if (amountKes > MAX_SINGLE_TRANSFER_KES) {
    return NextResponse.json(
      {
        error: `Exceeds M-Pesa single-transaction limit of KES ${MAX_SINGLE_TRANSFER_KES.toLocaleString()}.`,
      },
      { status: 422 }
    );
  }

  if (
    typeof currentBalanceKes !== "number" ||
    !Number.isFinite(currentBalanceKes) ||
    amountKes > currentBalanceKes
  ) {
    return NextResponse.json(
      { error: "Server rejected: Insufficient vault balance." },
      { status: 422 }
    );
  }

  // 5. Construct authoritative server-verified transaction
  const roundedAmount = Math.round(amountKes * 100) / 100;
  const reference = generateMpesaReference();

  const channelMap = {
    mpesa: "M-Pesa",
    till: "Buy Goods Till",
    paybill: "Paybill",
  } as const;

  const categoryMap = {
    mpesa: "transfer",
    till: "groceries",
    paybill: "utilities",
  } as const;

  const formattedNumber =
    mode === "mpesa" ? formatPhoneDisplay(trimmedNumber) : trimmedNumber;

  const defaultTitle =
    mode === "mpesa"
      ? formattedNumber
      : mode === "till"
        ? `Till ${formattedNumber}`
        : `Paybill ${formattedNumber}`;

  const subtitle =
    mode === "paybill" && accountNumber.trim()
      ? `Paybill ${formattedNumber} · Acct ${accountNumber.trim()}`
      : `${channelMap[mode]} · ${reference}`;

  const transaction: Transaction = {
    id: `tx-srv-${Date.now()}`,
    title: recipientName.trim() || defaultTitle,
    subtitle,
    amountKes: roundedAmount,
    direction: "out",
    channel: channelMap[mode],
    category: categoryMap[mode],
    reference,
    timestamp: formatCurrentTimestamp(),
    recipientNumber: formattedNumber,
    accountNumber: accountNumber.trim() || undefined,
    isNew: true,
  };

  if (idempotencyKey) {
    processedKeys.set(idempotencyKey, transaction);
    if (processedKeys.size > 200) {
      const oldestKey = processedKeys.keys().next().value;
      if (oldestKey) processedKeys.delete(oldestKey);
    }
  }

  return NextResponse.json({
    transaction,
    newBalanceKes: Math.round((currentBalanceKes - roundedAmount) * 100) / 100,
  });
}
