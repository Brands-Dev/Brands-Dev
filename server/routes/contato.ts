import { Hono } from 'hono';
import type { Env } from '../types';
import { verifyTurnstile } from '../lib/turnstile';
import { sendContactEmail } from '../lib/email';
import { saveContact } from '../lib/contact-repo';

export const contatoRoute = new Hono<{ Bindings: Env }>();

const REQUIRED_FIELDS = ['nome', 'email', 'tel', 'assunto', 'motivo', 'encontrou', 'mensagem'] as const;
// Public endpoint: cap sizes so a bot can't fill the database with huge rows.
const MAX_LENGTH: Record<(typeof REQUIRED_FIELDS)[number], number> = {
  nome: 120,
  email: 200,
  tel: 40,
  assunto: 200,
  motivo: 80,
  encontrou: 80,
  mensagem: 5000,
};

interface ContactBody {
  nome: string;
  email: string;
  tel: string;
  assunto: string;
  motivo: string;
  encontrou: string;
  mensagem: string;
  turnstileToken: string;
  lang?: string;
}

// The address also receives the confirmation email, so it must at least look like one.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

contatoRoute.post('/', async (c) => {
  const body = await c.req.json<Partial<ContactBody>>().catch(() => ({}) as Partial<ContactBody>);

  for (const field of REQUIRED_FIELDS) {
    const value = body[field];
    if (typeof value !== 'string' || !value.trim()) {
      return c.json({ status: 'error', error: `Preencha o campo de ${field} corretamente!` }, 400);
    }
    if (value.length > MAX_LENGTH[field]) {
      return c.json({ status: 'error', error: `O campo ${field} está muito longo.` }, 400);
    }
  }

  if (!EMAIL_PATTERN.test(body.email!.trim())) {
    return c.json({ status: 'error', error: 'Informe um e-mail válido.' }, 400);
  }

  const ip = c.req.header('CF-Connecting-IP');
  const validCaptcha = await verifyTurnstile(c.env, body.turnstileToken ?? '', ip);
  if (!validCaptcha) {
    return c.json(
      { status: 'error', error: 'Confirme que você não é um robô antes de enviar.' },
      400,
    );
  }

  const data = { ...(body as ContactBody), email: body.email!.trim(), lang: body.lang === 'en' ? 'en' : 'pt' };

  try {
    await saveContact(c.env, data);
    // The message is already stored; a failed notification email must not fail the request.
    await sendContactEmail(c.env, data).catch((error) => console.error('Falha ao enviar e-mail de contato', error));

    return c.json({ status: 'sucesso' });
  } catch (error) {
    console.error('Falha ao processar contato', error);
    return c.json(
      { status: 'error', error: 'Ocorreu um erro ao enviar sua mensagem. Tente novamente em instantes.' },
      500,
    );
  }
});
