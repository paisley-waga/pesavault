const MAX_CENTS = 25_000_000; // KES 250,000 demo limit

export function parsePayment(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const mode = b.mode;
  if (mode !== "mpesa" && mode !== "till" && mode !== "paybill") throw new Error("Unknown payment type");

  const recipientNumber = text(b.recipientNumber).replace(/[\s-]/g, "");
  if (!/^\+?\d{4,15}$/.test(recipientNumber)) throw new Error("Enter a valid number");

  // The name is optional: fall back to the number.
  const recipientName = text(b.recipientName) || recipientNumber;
  if (recipientName.length > 60) throw new Error("Recipient name is too long");

  const accountNumber = mode === "paybill" ? text(b.accountNumber) : "";
  if (mode === "paybill" && (!accountNumber || accountNumber.length > 30)) throw new Error("Enter an account number");

  const amountCents = b.amountCents;
  if (typeof amountCents !== "number" || !Number.isSafeInteger(amountCents) || amountCents < 100 || amountCents > MAX_CENTS) {
    throw new Error("Amount must be KES 1 to 250,000");
  }

  return { mode, recipientName, recipientNumber, accountNumber: accountNumber || null, amountCents } as const;
}

export function parseTopUp(amountCents: unknown) {
  if (typeof amountCents !== "number" || !Number.isSafeInteger(amountCents) || amountCents < 100 || amountCents > MAX_CENTS) {
    throw new Error("Amount must be KES 1 to 250,000");
  }
  return amountCents;
}
