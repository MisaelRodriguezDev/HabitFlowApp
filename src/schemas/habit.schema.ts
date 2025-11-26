import { z } from "zod"

export const HabitCreateSchema = z.object({
  user_id: z.string().uuid(),
  title: z.string().min(3).max(100),
  category: z.string().min(3).max(50),
  goal_type: z.enum(["daily", "weekly", "monthly"]),
  goal_value: z.number().int().positive(),
});

export const HabitUpdateSchema = z.object({
  title: z.string().min(3).max(100).optional(),
  category: z.string().min(3).max(50).optional(),
  goal_type: z.enum(["daily", "weekly", "monthly"]).optional(),
  goal_value: z.number().int().positive().optional(),
  enabled: z.boolean().optional(),
});

export const HabitReadSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  title: z.string(),
  category: z.string(),
  goal_type: z.string(),
  goal_value: z.number(),
  enabled: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type habitCreateData = z.infer<typeof HabitCreateSchema>;
export type habitUpdateData = z.infer<typeof HabitUpdateSchema>;
export type habitReadData = z.infer<typeof HabitReadSchema>;