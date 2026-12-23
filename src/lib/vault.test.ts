import { describe, expect, it } from "vitest";
import { moveToVault } from "./vault";

describe("moveToVault", () => {
  it("moves money without creating or losing any", () => {
    expect(moveToVault(5000, 0, 1000)).toEqual({ wallet: 4000, vault: 1000 });
  });

  it.each([0, -100, NaN])("rejects %s", (amount) => {
    expect(() => moveToVault(5000, 0, amount)).toThrow("Invalid amount");
  });

  it("rejects more than the wallet holds", () => {
    expect(() => moveToVault(500, 0, 1000)).toThrow("Insufficient balance");
  });
});
