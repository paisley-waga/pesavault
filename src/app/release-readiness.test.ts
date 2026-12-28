import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("PesaVault release readiness checks", () => {
  it("has core trust, 404, robots, and sitemap App Router files", () => {
    for (const rel of [
      "src/app/not-found.tsx",
      "src/app/robots.ts",
      "src/app/sitemap.ts",
      "src/app/terms/page.tsx",
    ]) {
      expect(existsSync(resolve(root, rel)), `${rel} should exist`).toBe(true);
    }
  });

  it("keeps pricing tiers and demo non-affiliation disclosures intact", () => {
    const pricing = readFileSync(resolve(root, "src/components/PricingTiersPanel.tsx"), "utf8");
    expect(pricing).toContain("Standard Wallet");
    expect(pricing).toContain("Virtual Visa");
    expect(pricing).toContain("Vault Plus");

    const terms = readFileSync(resolve(root, "src/app/terms/page.tsx"), "utf8");
    expect(terms).toContain("Safaricom");
    expect(terms).toContain("Visa");
  });

  it("keeps MMF chips single-line and avoids Sparkles in analytics", () => {
    const savings = readFileSync(resolve(root, "src/components/SavingsVaultsPanel.tsx"), "utf8");
    expect(savings).toContain("whitespace-nowrap");

    const analytics = readFileSync(resolve(root, "src/components/SpendAnalyticsPanel.tsx"), "utf8");
    expect(analytics).toContain("TrendingUp");
    expect(analytics).not.toContain("Sparkles");
  });
});
