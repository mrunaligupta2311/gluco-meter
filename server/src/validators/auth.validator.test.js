import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  registerSchema,
  loginSchema,
  updateProfileSchema
} from './auth.validator.js';

describe('Authentication schemas', () => {
  it('accepts valid registration and normalizes email', () => {
    const result = registerSchema.safeParse({
      name: ' Demo User ',
      email: ' DEMO@EXAMPLE.COM ',
      password: 'password123'
    });

    assert.equal(result.success, true);
    assert.equal(result.data.name, 'Demo User');
    assert.equal(result.data.email, 'demo@example.com');
  });

  it('rejects short passwords and invalid emails', () => {
    assert.equal(registerSchema.safeParse({
      name: 'Demo User',
      email: 'invalid',
      password: 'short'
    }).success, false);
  });

  it('accepts valid login credentials', () => {
    assert.equal(loginSchema.safeParse({
      email: 'user@example.com',
      password: 'password123'
    }).success, true);
  });

  it('rejects empty profile updates', () => {
    assert.equal(updateProfileSchema.safeParse({}).success, false);
  });

  it('accepts partial profile updates', () => {
    assert.equal(updateProfileSchema.safeParse({
      name: 'Updated User'
    }).success, true);
  });
});
