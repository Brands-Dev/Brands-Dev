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
export async function sendContactEmail(env: Env, data: ContactEmailData): Promise<void> {
  if (!env.RESEND_API_KEY) return;

  const html = `
    <p>Novo contato recebido pelo site:</p>
    <ul>
      <li><strong>Nome:</strong> ${data.nome}</li>
      <li><strong>E-mail:</strong> ${data.email}</li>
      <li><strong>Telefone:</strong> ${data.tel}</li>
      <li><strong>Motivo:</strong> ${data.motivo}</li>
      <li><strong>Onde encontrou:</strong> ${data.encontrou}</li>
      <li><strong>Assunto:</strong> ${data.assunto}</li>
      <li><strong>Mensagem:</strong> ${data.mensagem}</li>
    </ul>
  `;

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'BrandsDev <contato@brandsdev.com.br>',
      to: env.CONTACT_TO_EMAIL,
      reply_to: data.email,
      subject: `Novo contato: ${data.assunto}`,
      html,
    }),
  });
}
