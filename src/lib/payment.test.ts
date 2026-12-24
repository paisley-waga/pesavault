import { describe, expect, it } from "vitest";
import { parsePayment } from "./payment";

const good = { mode: "mpesa", recipientName: "Jane", recipientNumber: "0712 345 678", amountCents: 10000 };

describe("parsePayment", () => {
  it("accepts a normal payment and cleans the number", () => {
    expect(parsePayment(good).recipientNumber).toBe("0712345678");
  });

  it.each([0, -100, 10.5, NaN, 25_000_001, "10000"])("rejects amount %s", (amountCents) => {
    expect(() => parsePayment({ ...good, amountCents })).toThrow("Amount");
  });

  it("needs an account number for Paybill", () => {
    expect(() => parsePayment({ ...good, mode: "paybill" })).toThrow("account number");
  });
});
