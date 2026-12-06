import { z } from 'zod';
import { paise } from './subscription-model';
export const planSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    description: z.string().trim().max(500),
    firstYearPaise: paise,
    renewalPaise: paise,
    includedStands: z.number().int().min(0).max(1000),
    includedOutlets: z.number().int().min(1).max(50),
    features: z.string().trim().max(2000),
    active: z.boolean(),
  })
  .strict();
export type PlanValues = z.infer<typeof planSchema>;
export type Plan = PlanValues & { id: string };
export const standProductName = 'Arvik Smart Review Standalone';
