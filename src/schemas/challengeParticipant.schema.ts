import { z } from 'zod'

export const ChallengeParticipantCreateSchema = z.object({
  challenge_id: z.string().uuid(),
  user_id: z.string().uuid(),
});

export const ChallengeParticipantUpdateSchema = z.object({
  status: z.enum(["pending", "active", "completed"]).optional(),
  current_score: z.number().int().min(0).optional(),
});

export const ChallengeParticipantReadSchema = z.object({
  id: z.string().uuid(),
  challenge_id: z.string().uuid(),
  user_id: z.string().uuid(),
  status: z.string(),
  current_score: z.number(),
  joined_at: z.string(),
  enabled: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type challengeHabitCreateData = z.infer<typeof ChallengeParticipantCreateSchema>;
export type challengeHabitUpdateData = z.infer<typeof ChallengeParticipantUpdateSchema>;
export type challengeHabitReadData = z.infer<typeof ChallengeParticipantReadSchema>;