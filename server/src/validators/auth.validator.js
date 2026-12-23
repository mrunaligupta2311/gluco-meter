
import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(8).max(72)
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.'),
  password: z.string().min(1).max(72)
});

export const emailSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255)
});

export const verifyEmailSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  otp: z.string().regex(/^\d{6}$/, 'OTP must contain exactly 6 digits')
});

export const verifyResetOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  otp: z.string().regex(/^\d{6}$/, 'OTP must contain exactly 6 digits')
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  otp: z.string().regex(/^\d{6}$/, 'OTP must contain exactly 6 digits'),
  password: z.string().min(8).max(72)
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().toLowerCase().email().max(255).optional()
}).refine(data => Object.keys(data).length > 0, {
  message: 'At least one field is required.'
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(72),
  newPassword: z.string().min(8).max(72)
}).refine(data => data.currentPassword !== data.newPassword, {
  message: 'New password must be different.'
});

export const preferencesSchema = z.object({
  reminders: z.boolean(),
  weekly: z.boolean()
});
