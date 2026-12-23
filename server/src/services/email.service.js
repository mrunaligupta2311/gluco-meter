
import { env } from '../config/env.js';

export async function sendEmail({ to, name, subject, html, text }) {
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER_EMAIL) {
    const error = new Error('Email service is not configured.');
    error.code = 'EMAIL_NOT_CONFIGURED';
    throw error;
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'api-key': env.BREVO_API_KEY,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      sender: {
        name: env.BREVO_SENDER_NAME,
        email: env.BREVO_SENDER_EMAIL
      },
      to: [{ email: to, name: name || to }],
      subject,
      htmlContent: html,
      textContent: text
    }),
    signal: AbortSignal.timeout(15000)
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error('Brevo email request failed:', response.status, detail.slice(0, 300));
    const error = new Error('Unable to send email right now.');
    error.code = 'EMAIL_DELIVERY_FAILED';
    throw error;
  }

  return response.json();
}
