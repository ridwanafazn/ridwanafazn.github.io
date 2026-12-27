// src/lib/validation/asset.ts — body POST /admin/api/assets
import { z } from 'zod';

// Hanya field ini yang boleh masuk dari klien (id, deletedAt, dll diisi server).
export const assetCreateSchema = z.object({
  cloudinaryPublicId: z.string().min(1).max(255),
  originalName: z.string().max(255).nullish(),
  mimeType: z.string().max(100).nullish(),
  width: z.number().int().positive().nullish(),
  height: z.number().int().positive().nullish(),
  bytes: z.number().int().nonnegative().nullish(),
  format: z.string().max(20).nullish(),
  folder: z.string().max(100).default('portfolio'),
});

export type AssetCreateInput = z.infer<typeof assetCreateSchema>;
