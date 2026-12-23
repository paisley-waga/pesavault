const toCents = (n: number) => Math.round(n * 100) / 100;

export function moveToVault(wallet: number, vault: number, amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Invalid amount");
  if (amount > wallet) throw new Error("Insufficient balance");
  return { wallet: toCents(wallet - amount), vault: toCents(vault + amount) };
}

export function releaseFromVault(wallet: number, vault: number) {
  if (!Number.isFinite(vault) || vault <= 0) throw new Error("Nothing to unlock");
  return { wallet: toCents(wallet + vault), vault: 0 };
}
