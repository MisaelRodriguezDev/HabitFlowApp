import { z } from 'zod'

export const ChallengeHabitCreateSchema = z.object({
  challenge_id: z.string().uuid(),
  habit_id: z.string().uuid(),
  points_per_completion: z.number().int().min(1).default(1),
});

export const ChallengeHabitReadSchema = z.object({
  id: z.string().uuid(),
  challenge_id: z.string().uuid(),
  habit_id: z.string().uuid(),
  points_per_completion: z.number().int(),
  enabled: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type challengeHabitCreateData = z.infer<typeof ChallengeHabitCreateSchema>;
export type challengeHabitReadData = z.infer<typeof ChallengeHabitReadSchema>;