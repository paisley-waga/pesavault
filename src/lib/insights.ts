export interface Row {
  type: string;
  amount: bigint;
  channel: string | null;
  createdAt: Date;
}

const monthFormat = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "Africa/Nairobi" });

// Vault locks and releases only move your own money, so they are not counted.
export function summarise(rows: Row[]) {
  const months = new Map<string, { month: string; inCents: number; outCents: number }>();
  const spending = new Map<string, number>();

  for (const row of rows) {
    const incoming = row.type === "DEPOSIT";
    if (!incoming && row.type !== "TRANSFER") continue;

    const month = monthFormat.format(row.createdAt).slice(0, 7);
    const entry = months.get(month) ?? { month, inCents: 0, outCents: 0 };
    const cents = Number(row.amount);

    if (incoming) {
      entry.inCents += cents;
    } else {
      entry.outCents += cents;
      const label = row.channel === "Paybill" ? "Paybill" : row.channel === "Buy Goods Till" ? "Till" : "Send money";
      spending.set(label, (spending.get(label) ?? 0) + cents);
    }
    months.set(month, entry);
  }

  return {
    months: [...months.values()].sort((a, b) => a.month.localeCompare(b.month)).slice(-6),
    spending: [...spending].map(([label, cents]) => ({ label, cents })).sort((a, b) => b.cents - a.cents),
  };
}
