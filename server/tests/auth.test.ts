import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

vi.mock('../src/modules/auth/email.service', () => ({
  sendEmail: vi.fn().mockResolvedValue(undefined),
  buildPasswordResetEmail: vi.fn().mockReturnValue({ subject: 'test', html: 'test' }),
}));

import app from '../src/app';
import { User } from '../src/modules/auth/User.model';
import { ROLES } from '../src/core/config/constants';
import { PasswordResetToken } from '../src/modules/auth/PasswordResetToken.model';
import { generateRawToken, sha256 } from '../src/core/utils/hash';

describe('Auth', () => {
  beforeEach(async () => {
    await User.create({
      name: 'Super Admin',
      email: 'super@example.com',
      password: 'Password123!',
      role: ROLES.SUPER_ADMIN,
    });
  });

  it('logs in with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'super@example.com', password: 'Password123!' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  it('rejects invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'super@example.com', password: 'wrong' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects protected routes without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('resets password with a valid token', async () => {
    const user = await User.findOne({ email: 'super@example.com' });
    const rawToken = generateRawToken();
    await PasswordResetToken.create({
      user: user!._id,
      tokenHash: sha256(rawToken),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: rawToken, newPassword: 'NewPassword123!' });

    expect(res.status).toBe(200);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'super@example.com', password: 'NewPassword123!' });
    expect(loginRes.status).toBe(200);
  });
});
