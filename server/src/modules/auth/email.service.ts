import { env } from '../../core/config/env';
import { logger } from '../../core/utils/logger';

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

async function sendViaResend(input: SendEmailInput) {
  const { Resend } = await import('resend');
  const resend = new Resend(env.RESEND_API_KEY);
  await resend.emails.send({
    from: env.EMAIL_FROM,
    to: input.to,
    subject: input.subject,
    html: input.html,
  });
}

async function sendViaSendgrid(input: SendEmailInput) {
  const sgMail = (await import('@sendgrid/mail')).default;
  sgMail.setApiKey(env.SENDGRID_API_KEY ?? '');
  await sgMail.send({
    from: env.EMAIL_FROM,
    to: input.to,
    subject: input.subject,
    html: input.html,
  });
}

export async function sendEmail(input: SendEmailInput): Promise<void> {
  try {
    if (env.EMAIL_PROVIDER === 'sendgrid') {
      await sendViaSendgrid(input);
    } else {
      await sendViaResend(input);
    }
  } catch (err) {
    logger.error('Failed to send email', err);
    throw err;
  }
}

export function buildPasswordResetEmail(rawToken: string): { subject: string; html: string } {
  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${rawToken}`;
  return {
    subject: 'Reset your Asset Management System password',
    html: `<p>You requested a password reset.</p><p><a href="${resetUrl}">Click here to reset your password</a>. This link expires in 15 minutes.</p><p>If you did not request this, you can ignore this email.</p>`,
  };
}
