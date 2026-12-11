import { z } from 'zod';
import { ISSUE_CATEGORIES } from './issue-schema';

export const MAINTENANCE_STATUSES = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED'] as const;

export const createMaintenanceSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  room: z.string().trim().toUpperCase().min(2).max(20),
  assetCode: z.string().trim().toUpperCase().min(3).max(40),
  category: z.enum(ISSUE_CATEGORIES),
  technician: z.string().trim().min(2).max(60),
  scheduledDate: z.string().trim().min(4).max(30),
  status: z.enum(MAINTENANCE_STATUSES).default('SCHEDULED'),
  notes: z.string().trim().max(400).optional(),
});

export const updateMaintenanceSchema = z
  .object({
    status: z.enum(MAINTENANCE_STATUSES).optional(),
    technician: z.string().trim().min(2).max(60).optional(),
    scheduledDate: z.string().trim().min(4).max(30).optional(),
    notes: z.string().trim().max(400).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, {
    message: 'At least one field is required to update maintenance schedule',
  });

export type CreateMaintenanceInput = z.infer<typeof createMaintenanceSchema>;
export type UpdateMaintenanceInput = z.infer<typeof updateMaintenanceSchema>;
