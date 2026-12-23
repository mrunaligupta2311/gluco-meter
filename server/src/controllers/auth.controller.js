
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomBytes, createHash } from 'node:crypto';
import { pool } from '../config/database.js';
import { env } from '../config/env.js';
import { sendEmail } from '../services/email.service.js';

function createToken(userId) {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: env.JWT_EXPIRES_IN
  });
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.created_at
  };
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

async function createEmailToken(userId, purpose, minutes) {
  const rawToken = randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);

  await pool.query(
    `UPDATE auth_email_tokens
     SET used_at = NOW()
     WHERE user_id = $1 AND purpose = $2 AND used_at IS NULL`,
    [userId, purpose]
  );

  await pool.query(
    `INSERT INTO auth_email_tokens
      (user_id, token_hash, purpose, expires_at)
     VALUES ($1, $2, $3, NOW() + ($4 * INTERVAL '1 minute'))`,
    [userId, tokenHash, purpose, minutes]
  );

  return rawToken;
}

function emailTemplate(title, message, link, button) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:32px;color:#173d3a">
      <h1 style="color:#178f80">Sweety</h1>
      <h2>${title}</h2>
      <p style="line-height:1.7">${message}</p>
      <p style="margin:28px 0">
        <a href="${link}" style="background:#178f80;color:white;padding:14px 24px;border-radius:8px;text-decoration:none;font-weight:bold">${button}</a>
      </p>
      <p style="font-size:13px;color:#667">If you did not request this, you can ignore this email.</p>
    </div>`;
}

async function sendVerification(user) {
  const token = await createEmailToken(user.id, 'verify_email', 60);
  const link = `${env.CLIENT_URL}/verify-email?token=${encodeURIComponent(token)}`;

  await sendEmail({
    to: user.email,
    name: user.name,
    subject: 'Verify your Sweety account',
    html: emailTemplate(
      'Verify your email address',
      'Welcome to Sweety. Confirm your email address to activate your account.',
      link,
      'Verify email'
    ),
    text: `Verify your Sweety account: ${link}`
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.validatedBody;
    const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, email.toLowerCase(), passwordHash]
    );

    try {
      await sendVerification(result.rows[0]);
    } catch (mailError) {
      console.error('Verification email could not be sent:', mailError.code || 'EMAIL_ERROR');
      return res.status(503).json({
        success: false,
        accountCreated: true,
        message: 'Your account was created, but the verification email could not be sent. Please try resending it.'
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Account created. Please check your email to verify your account.',
      email: result.rows[0].email
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Try signing in or resending verification.'
      });
    }
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const result = await pool.query(
      `SELECT id, name, email, password_hash, created_at, email_verified_at
       FROM users WHERE email = $1`,
      [email.toLowerCase()]
    );

    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    if (!user.email_verified_at) {
      return res.status(403).json({
        success: false,
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Please verify your email before signing in. Check your inbox or request a new verification email.'
      });
    }

    res.json({
      success: true,
      message: 'Login successful.',
      token: createToken(user.id),
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const tokenHash = hashToken(req.validatedBody.token);

    const result = await pool.query(
      `SELECT id, user_id FROM auth_email_tokens
       WHERE token_hash = $1
         AND purpose = 'verify_email'
         AND used_at IS NULL
         AND expires_at > NOW()`,
      [tokenHash]
    );

    const token = result.rows[0];

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'This verification link is invalid or expired. Request a new one.'
      });
    }

    await pool.query(
      `UPDATE users SET email_verified_at = NOW(), updated_at = NOW()
       WHERE id = $1`,
      [token.user_id]
    );

    await pool.query(
      'UPDATE auth_email_tokens SET used_at = NOW() WHERE id = $1',
      [token.id]
    );

    res.json({ success: true, message: 'Email verified successfully. You can now sign in.' });
  } catch (error) {
    next(error);
  }
}

export async function resendVerification(req, res, next) {
  try {
    const email = req.validatedBody.email.toLowerCase();
    const result = await pool.query(
      `SELECT id, name, email FROM users
       WHERE email = $1 AND email_verified_at IS NULL`,
      [email]
    );

    if (result.rows[0]) {
      try {
        await sendVerification(result.rows[0]);
      } catch (error) {
        console.error('Resend verification failed:', error.code || 'EMAIL_ERROR');
        return res.status(503).json({
          success: false,
          message: 'Unable to send the email right now. Please try again later.'
        });
      }
    }

    res.json({
      success: true,
      message: 'If the account exists and needs verification, a new email has been sent.'
    });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = req.validatedBody.email.toLowerCase();

    const result = await pool.query(
      `SELECT id, name, email FROM users
       WHERE email = $1 AND email_verified_at IS NOT NULL`,
      [email]
    );

    if (result.rows[0]) {
      const user = result.rows[0];
      const token = await createEmailToken(user.id, 'reset_password', 30);
      const link = `${env.CLIENT_URL}/reset-password?token=${encodeURIComponent(token)}`;

      try {
        await sendEmail({
          to: user.email,
          name: user.name,
          subject: 'Reset your Sweety password',
          html: emailTemplate(
            'Reset your password',
            'We received a request to reset your Sweety password. This link expires in 30 minutes.',
            link,
            'Reset password'
          ),
          text: `Reset your Sweety password: ${link}`
        });
      } catch (error) {
        console.error('Password reset email failed:', error.code || 'EMAIL_ERROR');
        return res.status(503).json({
          success: false,
          message: 'Unable to send the reset email right now. Please try again later.'
        });
      }
    }

    res.json({
      success: true,
      message: 'If a verified account exists with that email, password reset instructions have been sent.'
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.validatedBody;
    const tokenHash = hashToken(token);

    const result = await pool.query(
      `SELECT id, user_id FROM auth_email_tokens
       WHERE token_hash = $1
         AND purpose = 'reset_password'
         AND used_at IS NULL
         AND expires_at > NOW()`,
      [tokenHash]
    );

    const record = result.rows[0];

    if (!record) {
      return res.status(400).json({
        success: false,
        message: 'This password reset link is invalid or expired. Request a new one.'
      });
    }

    const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);

    await pool.query(
      `UPDATE users SET password_hash = $1, updated_at = NOW()
       WHERE id = $2`,
      [passwordHash, record.user_id]
    );

    await pool.query(
      `UPDATE auth_email_tokens SET used_at = NOW()
       WHERE user_id = $1 AND purpose = 'reset_password' AND used_at IS NULL`,
      [record.user_id]
    );

    res.json({
      success: true,
      message: 'Password reset successfully. Please sign in with your new password.'
    });
  } catch (error) {
    next(error);
  }
}

export async function getProfile(req, res, next) {
  try {
    const result = await pool.query(
      'SELECT id, name, email, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.json({ success: true, user: publicUser(result.rows[0]) });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.validatedBody;
    const result = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name),
           email = COALESCE($2, email),
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, name, email, created_at`,
      [name ?? null, email?.toLowerCase() ?? null, req.user.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: publicUser(result.rows[0])
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'This email is already registered.'
      });
    }
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.validatedBody;
    const result = await pool.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (!(await bcrypt.compare(currentPassword, result.rows[0].password_hash))) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.'
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, env.BCRYPT_ROUNDS);
    await pool.query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [passwordHash, req.user.id]
    );

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    next(error);
  }
}

export async function getPreferences(req, res, next) {
  try {
    const result = await pool.query(
      `INSERT INTO user_preferences(user_id) VALUES($1)
       ON CONFLICT(user_id) DO UPDATE SET user_id = EXCLUDED.user_id
       RETURNING reading_reminders, weekly_summary`,
      [req.user.id]
    );

    res.json({
      success: true,
      preferences: {
        reminders: result.rows[0].reading_reminders,
        weekly: result.rows[0].weekly_summary
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function updatePreferences(req, res, next) {
  try {
    const { reminders, weekly } = req.validatedBody;
    const result = await pool.query(
      `INSERT INTO user_preferences(user_id, reading_reminders, weekly_summary)
       VALUES($1, $2, $3)
       ON CONFLICT(user_id) DO UPDATE SET
         reading_reminders = EXCLUDED.reading_reminders,
         weekly_summary = EXCLUDED.weekly_summary,
         updated_at = NOW()
       RETURNING reading_reminders, weekly_summary`,
      [req.user.id, reminders, weekly]
    );

    res.json({
      success: true,
      message: 'Preferences saved.',
      preferences: {
        reminders: result.rows[0].reading_reminders,
        weekly: result.rows[0].weekly_summary
      }
    });
  } catch (error) {
    next(error);
  }
}
