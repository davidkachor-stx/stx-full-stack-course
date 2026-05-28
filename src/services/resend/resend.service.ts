import { Resend } from 'resend';

export function getEmailService() {
  return new Resend(process.env.RESEND_API_KEY);
}