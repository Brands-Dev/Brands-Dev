import type { Env } from '../types';

export interface ContactEmailData {
  nome: string;
  email: string;
  tel: string;
  assunto: string;
  motivo: string;
  encontrou: string;
  mensagem: string;
}

/**
 * Sends the contact notification through Resend (https://resend.com), whose
 * free tier (3k emails/month) is plenty for a portfolio contact form.
 * Silently skipped when RESEND_API_KEY isn't set (e.g. local dev).
 */
// Visitor input goes into an HTML email: escape it so nobody can inject links or markup.
const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

export async function sendContactEmail(env: Env, data: ContactEmailData): Promise<void> {
  if (!env.RESEND_API_KEY) return;

  const e = (value: string) => escapeHtml(value).replace(/\n/g, '<br>');
  const html = `
    <p>Novo contato recebido pelo site:</p>
    <ul>
      <li><strong>Nome:</strong> ${e(data.nome)}</li>
      <li><strong>E-mail:</strong> ${e(data.email)}</li>
      <li><strong>Telefone:</strong> ${e(data.tel)}</li>
      <li><strong>Motivo:</strong> ${e(data.motivo)}</li>
      <li><strong>Onde encontrou:</strong> ${e(data.encontrou)}</li>
      <li><strong>Assunto:</strong> ${e(data.assunto)}</li>
      <li><strong>Mensagem:</strong> ${e(data.mensagem)}</li>
    </ul>
  `;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM_EMAIL,
      to: env.CONTACT_TO_EMAIL,
      reply_to: data.email,
      subject: `Novo contato: ${data.assunto}`,
      html,
    }),
  });
  // fetch doesn't throw on 4xx/5xx: surface Resend's reason (e.g. unverified domain) in the logs.
  if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`);
}
