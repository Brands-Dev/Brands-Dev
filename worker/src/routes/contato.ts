import { Hono } from 'hono';
import type { Env } from '../types';
import { appendRow, sheetsConfigured } from '../lib/sheets';
import { verifyTurnstile } from '../lib/turnstile';
import { sendContactEmail } from '../lib/email';

export const contatoRoute = new Hono<{ Bindings: Env }>();

const REQUIRED_FIELDS = ['nome', 'email', 'tel', 'assunto', 'motivo', 'encontrou', 'mensagem'] as const;

interface ContactBody {
  nome: string;
  email: string;
  tel: string;
  assunto: string;
  motivo: string;
  encontrou: string;
  mensagem: string;
  turnstileToken: string;
}

contatoRoute.post('/', async (c) => {
  const body = await c.req.json<Partial<ContactBody>>().catch(() => ({}) as Partial<ContactBody>);

  for (const field of REQUIRED_FIELDS) {
    if (!body[field]?.trim()) {
      return c.json({ status: 'error', error: `Preencha o campo de ${field} corretamente!` }, 400);
    }
  }

  const ip = c.req.header('CF-Connecting-IP');
  const validCaptcha = await verifyTurnstile(c.env, body.turnstileToken ?? '', ip);
  if (!validCaptcha) {
    return c.json(
      { status: 'error', error: 'Confirme que você não é um robô antes de enviar.' },
      400,
    );
  }

  const data = body as ContactBody;

  try {
    if (sheetsConfigured(c.env)) {
      await appendRow(c.env, 'Contatos!A2:H', [
        new Date().toISOString(),
        data.nome,
        data.email,
        data.tel,
        data.motivo,
        data.encontrou,
        data.assunto,
        data.mensagem,
      ]);
    } else {
      console.warn('GOOGLE_SHEET_ID não configurado — contato recebido apenas no log:', data);
    }

    await sendContactEmail(c.env, data);

    return c.json({ status: 'sucesso' });
  } catch (error) {
    console.error('Falha ao processar contato', error);
    return c.json(
      { status: 'error', error: 'Ocorreu um erro ao enviar sua mensagem. Tente novamente em instantes.' },
      500,
    );
  }
});
