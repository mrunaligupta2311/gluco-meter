
import { Router } from 'express';
import { env } from '../config/env.js';
import { rateLimit } from 'express-rate-limit';

import {
  register, login, getProfile, updateProfile,
  changePassword, getPreferences, updatePreferences,
  verifyEmail, resendVerification, forgotPassword, verifyResetOtp, resetPassword
} from '../controllers/auth.controller.js';

import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

import {
  registerSchema, loginSchema, updateProfileSchema,
  changePasswordSchema, preferencesSchema, emailSchema,
  verifyEmailSchema, verifyResetOtpSchema, resetPasswordSchema
} from '../validators/auth.validator.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.AUTH_RATE_LIMIT,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.'
  }
});

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);

router.post('/verify-email', authLimiter, validate(verifyEmailSchema), verifyEmail);
router.post('/resend-verification', authLimiter, validate(emailSchema), resendVerification);
router.post('/forgot-password', authLimiter, validate(emailSchema), forgotPassword);
router.post('/verify-reset-otp', authLimiter, validate(verifyResetOtpSchema), verifyResetOtp);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), resetPassword);

router.get('/me', authenticate, getProfile);
router.put('/me', authenticate, validate(updateProfileSchema), updateProfile);
router.post('/change-password', authenticate, validate(changePasswordSchema), changePassword);
router.get('/preferences', authenticate, getPreferences);
router.put('/preferences', authenticate, validate(preferencesSchema), updatePreferences);

export default router;
