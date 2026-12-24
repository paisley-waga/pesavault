import { describe, expect, it } from "vitest";
import { parseTopUp } from "./payment";

describe("parseTopUp", () => {
  it("accepts a normal amount", () => {
    expect(parseTopUp(2_500_000)).toBe(2_500_000);
  });

  it.each([0, -100, 10.5, 25_000_001, "100"])("rejects %s", (amount) => {
    expect(() => parseTopUp(amount)).toThrow("Amount");
  });
});
