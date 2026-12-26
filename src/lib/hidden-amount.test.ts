import { describe, expect, it } from "vitest";
import { hiddenAmount } from "./hidden-amount";

describe("hiddenAmount", () => {
  it("points down for money in", () => {
    expect(hiddenAmount("in", "KES")).toBe("↓ KES ••••••");
  });

  it("points up for money out", () => {
    expect(hiddenAmount("out", "USD")).toBe("↑ USD ••••••");
  });
});
