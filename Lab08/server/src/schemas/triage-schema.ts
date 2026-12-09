import { z } from 'zod';

export const triageSuggestSchema = z.object({
  title: z.string().trim().max(100).default(''),
  description: z
    .string({ required_error: 'Description is required for triage' })
    .trim()
    .min(3, 'Provide at least 3 characters for smart triage')
    .max(1000),
  room: z.string().trim().max(20).optional(),
});

export type TriageSuggestInput = z.infer<typeof triageSuggestSchema>;
