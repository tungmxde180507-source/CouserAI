import { z } from 'zod';

export const ROOM_STATUSES = ['OPERATIONAL', 'MAINTENANCE'] as const;

export const createRoomSchema = z.object({
  code: z
    .string({ required_error: 'Room code is required' })
    .trim()
    .toUpperCase()
    .min(2, 'Room code must be at least 2 characters')
    .max(20, 'Room code must be at most 20 characters'),
  building: z
    .string({ required_error: 'Building name is required' })
    .trim()
    .min(2, 'Building name must be at least 2 characters')
    .max(40),
  floor: z.number().int().min(1).max(20),
  capacity: z.number().int().min(5).max(500).default(35),
  roomType: z.string().trim().min(2).max(40).default('Lecture Hall'),
  equipment: z
    .string({ required_error: 'Equipment summary is required' })
    .trim()
    .min(2)
    .max(300),
  status: z.enum(ROOM_STATUSES).default('OPERATIONAL'),
});

export const updateRoomSchema = createRoomSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one room field is required' },
);

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
