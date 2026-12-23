import { describe, expect, it } from "vitest";
import { releaseFromVault } from "./vault";

describe("releaseFromVault", () => {
  it("returns the savings to the wallet", () => {
    expect(releaseFromVault(4000, 1000)).toEqual({ wallet: 5000, vault: 0 });
  });

  it.each([0, -100, NaN])("rejects a vault holding %s", (saved) => {
    expect(() => releaseFromVault(4000, saved)).toThrow("Nothing to unlock");
  });
});
