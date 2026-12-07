import { z } from 'zod';

export const commentBodySchema = z.object({
  content: z
    .string({ required_error: 'Comment content is required' })
    .trim()
    .min(1, 'Comment content is required')
    .max(500, 'Comment content must be at most 500 characters'),
});

export type CommentBodyInput = z.infer<typeof commentBodySchema>;
