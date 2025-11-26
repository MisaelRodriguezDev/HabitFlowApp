import { z } from "zod";

export const HabitLogCreateSchema = z.object({
  habit_id: z.string().uuid(),
  user_id: z.string().uuid(),
  log_date: z.string().refine(d => !Number.isNaN(Date.parse(d)), { message: "Fecha inválida" }),
  progress_value: z.number().int().min(0),
  status: z.enum(["pending", "in_progress", "completed"]),
});

export const HabitLogUpdateSchema = z.object({
  progress_value: z.number().int().min(0).optional(),
  status: z.enum(["pending", "in_progress", "completed"]).optional(),
});

export const HabitLogReadSchema = z.object({
  id: z.string().uuid(),
  habit_id: z.string().uuid(),
  user_id: z.string().uuid(),
  log_date: z.string(),
  progress_value: z.number(),
  status: z.string(),
  enabled: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type habitLogCreateData = z.infer<typeof HabitLogCreateSchema>;
export type habitLogUpdateData = z.infer<typeof HabitLogUpdateSchema>;
export type habitLogReadData = z.infer<typeof HabitLogReadSchema>;