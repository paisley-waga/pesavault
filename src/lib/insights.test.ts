import { describe, expect, it } from "vitest";
import { summarise } from "./insights";

const row = (type: string, amount: number, date: string, channel: string | null = null) => ({
  type, amount: BigInt(amount), channel, createdAt: new Date(date),
});

describe("summarise", () => {
  it("totals money in and out per month", () => {
    const result = summarise([
      row("DEPOSIT", 5000, "2026-11-10T09:00:00Z"),
      row("TRANSFER", 2000, "2026-11-12T09:00:00Z", "Paybill"),
    ]);
    expect(result.months).toEqual([{ month: "2026-11", inCents: 5000, outCents: 2000 }]);
    expect(result.spending).toEqual([{ label: "Paybill", cents: 2000 }]);
  });

  it("ignores vault movements", () => {
    const result = summarise([row("VAULT_DEPOSIT", 900, "2026-12-01T09:00:00Z")]);
    expect(result).toEqual({ months: [], spending: [] });
  });

  it("uses Nairobi time for the month", () => {
    const result = summarise([row("DEPOSIT", 100, "2026-11-30T22:00:00Z")]);
    expect(result.months[0].month).toBe("2026-12");
  });
});
