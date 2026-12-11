import { z } from 'zod';

export const ISSUE_CATEGORIES = [
  'ELECTRICAL',
  'HVAC',
  'PROJECTOR',
  'NETWORK',
  'FURNITURE',
] as const;

export const ISSUE_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const;
export const ISSUE_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'] as const;

export const listIssuesQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  room: z.string().trim().max(20).optional(),
  category: z
    .enum(ISSUE_CATEGORIES, {
      errorMap: () => ({ message: 'Invalid category filter' }),
    })
    .optional(),
  status: z
    .enum(ISSUE_STATUSES, {
      errorMap: () => ({ message: 'Invalid status filter' }),
    })
    .optional(),
});

export const createIssueSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title is required')
    .max(100, 'Title must be at most 100 characters'),
  description: z
    .string({ required_error: 'Description is required' })
    .trim()
    .min(1, 'Description is required')
    .max(1000, 'Description must be at most 1000 characters'),
  room: z
    .string({ required_error: 'Room code is required' })
    .trim()
    .min(2, 'Room code must be at least 2 characters')
    .max(20, 'Room code must be at most 20 characters'),
  category: z.enum(ISSUE_CATEGORIES, {
    errorMap: () => ({ message: 'Invalid issue category' }),
  }),
  priority: z
    .enum(ISSUE_PRIORITIES, {
      errorMap: () => ({ message: 'Invalid issue priority' }),
    })
    .default('MEDIUM'),
  assetCode: z.string().trim().max(40).optional(),
  aiTriageNote: z.string().trim().max(400).optional(),
});

export const updateIssueSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title cannot be empty')
      .max(100, 'Title must be at most 100 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .min(1, 'Description cannot be empty')
      .max(1000, 'Description must be at most 1000 characters')
      .optional(),
    room: z
      .string()
      .trim()
      .min(2, 'Room code must be at least 2 characters')
      .max(20, 'Room code must be at most 20 characters')
      .optional(),
    category: z
      .enum(ISSUE_CATEGORIES, {
        errorMap: () => ({ message: 'Invalid issue category' }),
      })
      .optional(),
    priority: z
      .enum(ISSUE_PRIORITIES, {
        errorMap: () => ({ message: 'Invalid issue priority' }),
      })
      .optional(),
    status: z
      .enum(ISSUE_STATUSES, {
        errorMap: () => ({ message: 'Invalid issue status' }),
      })
      .optional(),
    assetCode: z.string().trim().max(40).nullable().optional(),
    assigneeId: z.number().int().positive().nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type ListIssuesQuery = z.infer<typeof listIssuesQuerySchema>;
export type CreateIssueInput = z.infer<typeof createIssueSchema>;
export type UpdateIssueInput = z.infer<typeof updateIssueSchema>;
