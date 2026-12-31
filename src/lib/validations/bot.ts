import { z } from "zod";

export const BOT_BRAND_COLOR_PRESETS = [
  { label: "Deep Slate", hex: "#0F172A" },
  { label: "Emerald", hex: "#059669" },
  { label: "Charcoal", hex: "#18181B" },
  { label: "Ocean Slate", hex: "#1E3A5F" },
  { label: "Forest", hex: "#065F46" },
] as const;

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{6})$/, "Enter a valid 6-digit hex color (e.g. #0F172A)");

export const botSlugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters")
  .max(60, "Slug must be 60 characters or fewer")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug may only contain lowercase letters, numbers, and single hyphens"
  );

export const optionalUrlSchema = z
  .string()
  .trim()
  .transform((val) => (val === "" ? null : val))
  .nullable()
  .refine(
    (val) => {
      if (val === null) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Enter a valid http:// or https:// website URL" }
  );

export const createBotSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Bot name must be at least 2 characters")
    .max(80, "Bot name must be 80 characters or fewer"),
  slug: botSlugSchema.optional(),
  website_url: optionalUrlSchema.optional().default(null),
  brand_color: hexColorSchema.default("#0F172A"),
  welcome_message: z
    .string()
    .trim()
    .min(4, "Welcome message must be at least 4 characters")
    .max(400, "Welcome message must be 400 characters or fewer")
    .default("Hello! How can I help you today?"),
  system_prompt: z
    .string()
    .trim()
    .min(10, "System prompt must be at least 10 characters")
    .max(4000, "System prompt must be 4000 characters or fewer")
    .default(
      "You are a helpful AI concierge. Answer questions concisely using verified workspace knowledge, qualify leads naturally, and assist with scheduling appointments."
    ),
  lead_capture_enabled: z.boolean().default(true),
  booking_enabled: z.boolean().default(true),
  handoff_enabled: z.boolean().default(true),
  widget_position: z.enum(["bottom-right", "bottom-left"]).default("bottom-right"),
  status: z.enum(["active", "paused", "draft"]).default("active"),
});

export const updateBotSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Bot name must be at least 2 characters")
    .max(80, "Bot name must be 80 characters or fewer")
    .optional(),
  slug: botSlugSchema.optional(),
  website_url: optionalUrlSchema.optional(),
  brand_color: hexColorSchema.optional(),
  welcome_message: z
    .string()
    .trim()
    .min(4, "Welcome message must be at least 4 characters")
    .max(400, "Welcome message must be 400 characters or fewer")
    .optional(),
  system_prompt: z
    .string()
    .trim()
    .min(10, "System prompt must be at least 10 characters")
    .max(4000, "System prompt must be 4000 characters or fewer")
    .optional(),
  lead_capture_enabled: z.boolean().optional(),
  booking_enabled: z.boolean().optional(),
  handoff_enabled: z.boolean().optional(),
  widget_position: z.enum(["bottom-right", "bottom-left"]).optional(),
  status: z.enum(["active", "paused", "draft"]).optional(),
});

export type CreateBotInput = z.infer<typeof createBotSchema>;
export type UpdateBotInput = z.infer<typeof updateBotSchema>;

/**
 * Generates a clean URL-safe slug from a bot or workspace name.
 */
export function generateSlug(input: string, fallback = "bot"): string {
  const cleaned = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");

  return cleaned || fallback;
}
