import type { Transaction as Row } from "@/generated/prisma";
import type { Transaction, TransactionChannel } from "@/lib/types";

const dateFormat = new Intl.DateTimeFormat("en-KE", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Nairobi",
});

export function toView(row: Row & { vault?: { name: string; lockLabel: string } | null }): Transaction {
  const incoming = row.type === "DEPOSIT" || row.type === "VAULT_RELEASE";
  const action =
    row.type === "VAULT_DEPOSIT" ? "Locked" :
    row.type === "VAULT_RELEASE" ? "Unlocked" :
    incoming ? "Received" : "Sent";
  const reference = row.reference ?? "PV" + row.id.slice(-8).toUpperCase();
  const channel = (row.channel ?? "M-Pesa") as TransactionChannel;
  return {
    id: row.id,
    title: row.vault ? `${action}: ${row.vault.name}` : row.description ?? action,
    subtitle: `${row.vault?.lockLabel ?? row.recipientNumber ?? "Wallet"} · ${reference}`,
    amountKes: Number(row.amount) / 100,
    direction: incoming ? "in" : "out",
    channel,
    category: row.type === "DEPOSIT" ? "income" : channel === "Paybill" ? "utilities" : channel === "Buy Goods Till" ? "groceries" : "transfer",
    reference,
    timestamp: dateFormat.format(row.createdAt),
    recipientNumber: row.recipientNumber ?? undefined,
    accountNumber: row.accountNumber ?? undefined,
  };
}
