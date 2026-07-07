import { User } from './User.model';
import { PasswordResetToken } from './PasswordResetToken.model';
import { AppError } from '../../core/utils/apiError';
import { signToken } from '../../core/utils/jwt';
import { generateRawToken, sha256 } from '../../core/utils/hash';
import { sendEmail, buildPasswordResetEmail } from './email.service';
import { PASSWORD_RESET_TOKEN_TTL_MINUTES } from '../../core/config/constants';

export async function login(email: string, password: string) {
  const user = await User.findOne({ email, isDeleted: false }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  if (!user.isActive) {
    throw new AppError('Account is deactivated', 403);
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken({ id: user.id, role: user.role });
  return { token, user };
}

export async function requestPasswordReset(email: string): Promise<void> {
  const user = await User.findOne({ email, isDeleted: false });
  if (!user) return; // don't reveal whether the account exists

  const rawToken = generateRawToken();
  const tokenHash = sha256(rawToken);
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MINUTES * 60 * 1000);

  await PasswordResetToken.create({ user: user._id, tokenHash, expiresAt });

  const { subject, html } = buildPasswordResetEmail(rawToken);
  await sendEmail({ to: user.email, subject, html });
}

export async function resetPassword(rawToken: string, newPassword: string): Promise<void> {
  const tokenHash = sha256(rawToken);
  const resetRecord = await PasswordResetToken.findOne({
    tokenHash,
    used: false,
    expiresAt: { $gt: new Date() },
  });

  if (!resetRecord) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  const user = await User.findById(resetRecord.user);
  if (!user) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  user.password = newPassword;
  await user.save();

  resetRecord.used = true;
  await resetRecord.save();
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = await User.findById(userId).select('+password');
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect', 400);
  }
  user.password = newPassword;
  await user.save();
}
