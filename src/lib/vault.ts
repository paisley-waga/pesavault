const toCents = (n: number) => Math.round(n * 100) / 100;

export function moveToVault(wallet: number, vault: number, amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Invalid amount");
  if (amount > wallet) throw new Error("Insufficient balance");
  return { wallet: toCents(wallet - amount), vault: toCents(vault + amount) };
}
