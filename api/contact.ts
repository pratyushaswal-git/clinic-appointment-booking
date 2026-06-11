// Vercel serverless function: receives "Book a demo" form submissions and
// forwards them as an email via Resend.
//
// Required env vars (set in the Vercel dashboard):
//   RESEND_API_KEY     — API key from https://resend.com
//   CONTACT_TO_EMAIL   — destination inbox (default: pratyush.aswal@gmail.com)
//   CONTACT_FROM_EMAIL — verified sender (default: Resend's onboarding sender)
//
// Until RESEND_API_KEY is configured this returns 503 and the frontend shows
// its phone/email fallback message.

import type { VercelRequest, VercelResponse } from '@vercel/node';

interface ContactBody {
  name?: string;
  clinic?: string;
  phone?: string;
  email?: string;
  preferredTime?: string;
  message?: string;
  company?: string; // honeypot
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  // Vercel parses JSON bodies automatically when Content-Type is application/json
  const body: ContactBody = typeof req.body === 'object' && req.body !== null ? req.body : {};

  // Honeypot filled → almost certainly a bot. Pretend success.
  if (body.company) {
    res.status(200).json({ ok: true });
    return;
  }

  const name = (body.name || '').trim().slice(0, 200);
  const phone = (body.phone || '').trim().slice(0, 30);
  if (!name || phone.replace(/\D/g, '').length < 10) {
    res.status(400).json({ error: 'Name and a valid phone are required' });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: 'Email delivery not configured' });
    return;
  }

  // Env values pasted into the Vercel dashboard sometimes carry stray quotes
  // or whitespace — strip them, and validate the format Resend requires
  // (`email@example.com` or `Name <email@example.com>`), falling back to
  // known-good defaults rather than failing the whole send.
  const clean = (v: string | undefined) => (v || '').trim().replace(/^["']+|["']+$/g, '').trim();
  const isValidSender = (v: string) => /^[^<>\s]+@[^<>\s]+\.[^<>\s]+$/.test(v) || /^.+<[^<>\s]+@[^<>\s]+\.[^<>\s]+>$/.test(v);

  const toEnv = clean(process.env.CONTACT_TO_EMAIL);
  const fromEnv = clean(process.env.CONTACT_FROM_EMAIL);
  const to = isValidSender(toEnv) ? toEnv : 'pratyush.aswal@gmail.com';
  const from = isValidSender(fromEnv) ? fromEnv : 'Sahyog Demo Requests <onboarding@resend.dev>';

  const fields: Array<[string, string]> = [
    ['Name', name],
    ['Clinic', (body.clinic || '—').trim().slice(0, 200)],
    ['Phone', phone],
    ['Email', (body.email || '—').trim().slice(0, 200)],
    ['Preferred time', (body.preferredTime || '—').trim().slice(0, 200)],
    ['Message', (body.message || '—').trim().slice(0, 2000)],
  ];

  const html = `
    <h2>New demo request — Sahyog</h2>
    <table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">
      ${fields
        .map(
          ([k, v]) =>
            `<tr><td style="font-weight:bold;vertical-align:top;border:1px solid #ddd">${k}</td><td style="border:1px solid #ddd;white-space:pre-wrap">${esc(v)}</td></tr>`
        )
        .join('')}
    </table>`;

  const resendRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: body.email ? [body.email.trim().slice(0, 200)] : undefined,
      subject: `Demo request: ${name}${body.clinic ? ` (${body.clinic.trim().slice(0, 100)})` : ''}`,
      html,
    }),
  });

  if (!resendRes.ok) {
    const detail = await resendRes.text().catch(() => '');
    console.error('Resend error:', resendRes.status, detail);
    // Surface Resend's message (no secrets in it) to make misconfiguration
    // (unverified sender, restricted test recipient, bad key) diagnosable.
    res.status(502).json({ error: 'Email delivery failed', resendStatus: resendRes.status, detail: detail.slice(0, 500) });
    return;
  }

  res.status(200).json({ ok: true });
}
