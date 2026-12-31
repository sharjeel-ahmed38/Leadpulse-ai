import { describe, expect, it } from "vitest";
import {
  botSlugSchema,
  createBotSchema,
  generateSlug,
  updateBotSchema,
} from "@/lib/validations/bot";

describe("Slug generation", () => {
  it("normalizes mixed case, spaces, and punctuation into clean slugs", () => {
    expect(generateSlug("Apex Dental & Aesthetics!")).toBe(
      "apex-dental-aesthetics"
    );
    expect(generateSlug("  Café   Concierge 2026  ")).toBe(
      "cafe-concierge-2026"
    );
  });

  it("returns fallback when input has no alphanumeric characters", () => {
    expect(generateSlug("---!!!---")).toBe("bot");
    expect(generateSlug("", "workspace")).toBe("workspace");
  });

  it("truncates slugs cleanly without trailing hyphens", () => {
    const longInput = "a".repeat(47) + " " + "b".repeat(20);
    const result = generateSlug(longInput);
    expect(result.length).toBeLessThanOrEqual(48);
    expect(result.endsWith("-")).toBe(false);
  });
});

describe("Bot Zod schemas", () => {
  it("validates well-formed bot slugs and rejects invalid ones", () => {
    expect(botSlugSchema.safeParse("apex-dental").success).toBe(true);
    expect(botSlugSchema.safeParse("bot-01").success).toBe(true);

    expect(botSlugSchema.safeParse("Apex-Dental").success).toBe(false);
    expect(botSlugSchema.safeParse("apex--dental").success).toBe(false);
    expect(botSlugSchema.safeParse("-apex").success).toBe(false);
    expect(botSlugSchema.safeParse("a").success).toBe(false);
  });

  it("applies defaults and normalizes blank website_url to null on createBotSchema", () => {
    const parsed = createBotSchema.safeParse({
      name: "Apex Concierge",
      website_url: "",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.website_url).toBeNull();
      expect(parsed.data.brand_color).toBe("#0F172A");
      expect(parsed.data.lead_capture_enabled).toBe(true);
      expect(parsed.data.booking_enabled).toBe(true);
      expect(parsed.data.status).toBe("active");
    }
  });

  it("rejects non-http URLs and invalid hex colors", () => {
    const badUrl = createBotSchema.safeParse({
      name: "Sales Bot",
      website_url: "ftp://example.com",
    });
    expect(badUrl.success).toBe(false);

    const badColor = createBotSchema.safeParse({
      name: "Sales Bot",
      brand_color: "blue",
    });
    expect(badColor.success).toBe(false);
  });

  it("validates partial updates in updateBotSchema", () => {
    const valid = updateBotSchema.safeParse({
      status: "paused",
      brand_color: "#059669",
      widget_position: "bottom-left",
    });
    expect(valid.success).toBe(true);

    const invalidStatus = updateBotSchema.safeParse({
      status: "archived",
    });
    expect(invalidStatus.success).toBe(false);
  });
});
