import { z } from 'zod'

// Create
export const ChallengeCreateSchema = z.object({
  created_by: z.string().uuid(),
  title: z.string().min(3, "El título debe tener al menos 3 caracteres").max(100),
  start_date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: "Fecha de inicio inválida" }),
  end_date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: "Fecha de fin inválida" }),
  is_public: z.boolean().default(false),
}).refine(data => new Date(data.end_date) >= new Date(data.start_date), {
  message: "La fecha de fin debe ser igual o posterior a la fecha de inicio",
  path: ["end_date"],
});

// Update
export const ChallengeUpdateSchema = z.object({
  title: z.string().min(3).max(100).optional(),
  start_date: z.string().optional().refine(d => !d || !Number.isNaN(Date.parse(d)), { message: "Fecha de inicio inválida" }),
  end_date: z.string().optional().refine(d => !d || !Number.isNaN(Date.parse(d)), { message: "Fecha de fin inválida" }),
  is_public: z.boolean().optional(),
  status: z.enum(["pending", "active", "completed"]).optional(),
  enabled: z.boolean().optional(),
}).refine(data => !data.start_date || !data.end_date || new Date(data.end_date) >= new Date(data.start_date), {
  message: "La fecha de fin debe ser igual o posterior a la fecha de inicio",
  path: ["end_date"],
});

// Read
export const ChallengeReadSchema = z.object({
  id: z.string().uuid(),
  created_by: z.string().uuid(),
  title: z.string(),
  start_date: z.string(),
  end_date: z.string(),
  is_public: z.boolean(),
  status: z.string(),
  enabled: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type challengeCreateData = z.infer<typeof ChallengeCreateSchema>;
export type challengeUpdateData = z.infer<typeof ChallengeUpdateSchema>;
export type challengeReadData = z.infer<typeof ChallengeReadSchema>;