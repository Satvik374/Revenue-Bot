import { z } from "zod";

export const previewBoxSchema = z.object({
  id: z.string(),
  url: z.string().url().optional(),
  refreshInterval: z.number().min(5).max(3600), // seconds
  refreshUnit: z.enum(["seconds", "minutes"]).default("seconds"),
  isActive: z.boolean().default(false),
  isPaused: z.boolean().default(false),
  isLoading: z.boolean().default(false),
  hasError: z.boolean().default(false),
  errorMessage: z.string().optional(),
  lastRefresh: z.date().optional(),
  title: z.string().optional(),
});

export const dashboardSettingsSchema = z.object({
  gridLayout: z.enum(["auto", "2x2", "3x3", "2x5"]).default("auto"),
  boxes: z.array(previewBoxSchema).max(50),
  globalPaused: z.boolean().default(false),
  maxSlots: z.number().min(1).max(50).default(20),
});

export type PreviewBox = z.infer<typeof previewBoxSchema>;
export type DashboardSettings = z.infer<typeof dashboardSettingsSchema>;

export const createPreviewBoxSchema = previewBoxSchema.omit({
  id: true,
  lastRefresh: true,
});

export type CreatePreviewBox = z.infer<typeof createPreviewBoxSchema>;
