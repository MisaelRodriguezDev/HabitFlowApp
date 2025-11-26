import { z } from "zod"

export const UserCreateSchema = z.object({
  first_name: z.string().min(2).max(50),
  last_name: z.string().min(2).max(50),
  username: z.string().min(3).max(30),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(6),
  confirmPassword: z.string().min(6)
}).refine(data => data.password === data.confirmPassword, {
    message: "Las contraseñas no son iguales",
    path: ['confirmPassword']
});

export const UserLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const UserUpdateSchema = z.object({
  first_name: z.string().min(2).max(50).optional(),
  last_name: z.string().min(2).max(50).optional(),
  username: z.string().min(3).max(30).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  password: z.string().min(6).optional(),
  enabled: z.boolean().optional(),
});

export const UserReadSchema = z.object({
  id: z.string().uuid(),
  first_name: z.string(),
  last_name: z.string(),
  username: z.string(),
  email: z.string(),
  phone: z.string().optional(),
  is_confirmed: z.boolean(),
  image_url: z.string().url(),
  enabled: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const UserProfileCreateSchema = z.object({
  user_id: z.string().uuid(),
  display_name: z.string().min(2).max(50).optional(),
  avatar_url: z.string().url().optional(),
  timezone: z.string().default("UTC"),
});

export const UserProfileUpdateSchema = z.object({
  display_name: z.string().min(2).max(50).optional(),
  avatar_url: z.string().url().optional(),
  timezone: z.string().optional(),
});

export const UserProfileReadSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  display_name: z.string().optional(),
  avatar_url: z.string().optional(),
  timezone: z.string(),
  enabled: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type userCreateData = z.infer<typeof UserCreateSchema>;
export type userLoginData = z.infer<typeof UserLoginSchema>;
export type userUpdateData = z.infer<typeof UserUpdateSchema>;
export type userReadData = z.infer<typeof UserReadSchema>;
export type userProfileCreateData = z.infer<typeof UserProfileCreateSchema>;
export type userProfileUpdateData = z.infer<typeof UserProfileUpdateSchema>;
export type UserProfileReadData = z.infer<typeof UserProfileReadSchema>;