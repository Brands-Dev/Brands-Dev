import type { Env } from '../types';
import pt from '../../public/i18n/pt.json';
import en from '../../public/i18n/en.json';

export interface ContactEmailData {
  nome: string;
  email: string;
  tel: string;
  assunto: string;
  motivo: string;
  encontrou: string;
  mensagem: string;
  /** Language the visitor used on the site: their confirmation email goes out in it. */
  lang?: string;
}

type Lang = 'pt' | 'en';
const LABELS: Record<Lang, Record<string, string>> = { pt, en };

const SITE_URL = 'https://brandsdev.com.br';
const LOGO_URL = 'https://cdn.brandsdev.com.br/logo_horizontal_azul-02.png';
const PRIMARY = '#326273';
const SECONDARY = '#0e3d59';
const FONT = "'Segoe UI', Helvetica, Arial, sans-serif";

const TEXT = {
  pt: {
    visitorSubject: 'Recebi sua mensagem | BrandsDev',
    greeting: (nome: string) => `Olá, <strong>${nome}</strong>!`,
    thanks:
      'Obrigado por entrar em contato! Fico muito feliz em poder ajudar no seu projeto. Sua mensagem será analisada com atenção e, em breve, retorno para conversarmos sobre suas necessidades.',
    summary: 'Informações enviadas pelo formulário',
    cta: 'Conheça meus projetos',
    signoff: 'Atenciosamente,',
    fields: { nome: 'Nome', email: 'E-mail', tel: 'Telefone', motivo: 'Motivo do contato', encontrou: 'Onde me encontrou', assunto: 'Assunto', mensagem: 'Mensagem' },
  },
  en: {
    visitorSubject: 'I received your message | BrandsDev',
    greeting: (nome: string) => `Hi, <strong>${nome}</strong>!`,
    thanks:
      "Thank you for getting in touch! I'm glad to help with your project. Your message will be read carefully and I'll get back to you soon to talk about what you need.",
    summary: 'What you sent through the form',
    cta: 'See my projects',
    signoff: 'Best regards,',
    fields: { nome: 'Name', email: 'Email', tel: 'Phone', motivo: 'Reason for contact', encontrou: 'Where you found me', assunto: 'Subject', mensagem: 'Message' },
  },
} as const;

// Visitor input goes into an HTML email: escape it so nobody can inject links or markup.
const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
const e = (value: string) => escapeHtml(value).replace(/\r?\n/g, '<br>');

/** The form sends option keys (motivo-orcamento…); show their text instead. */
const label = (key: string, lang: Lang) => LABELS[lang][key] ?? key;

function button(href: string, text: string): string {
  return `<table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin:28px 0 4px">
    <tr><td style="border-radius:999px;background:${PRIMARY}">
      <a href="${href}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:999px">${text} &rarr;</a>
    </td></tr>
  </table>`;
}

function details(data: ContactEmailData, lang: Lang, title: string): string {
  const f = TEXT[lang].fields;
  const rows: [string, string][] = [
    [f.nome, e(data.nome)],
    [f.email, `<a href="mailto:${escapeHtml(data.email)}" style="color:${PRIMARY}">${e(data.email)}</a>`],
    [f.tel, e(data.tel)],
    [f.motivo, e(label(data.motivo, lang))],
    [f.encontrou, e(label(data.encontrou, lang))],
    [f.assunto, e(data.assunto)],
  ];
  const rowHtml = rows
    .map(
      ([name, value]) => `<tr>
        <td valign="top" style="padding:6px 12px 6px 0;width:42%;font-weight:700;color:#3a3a3a">${name}</td>
        <td valign="top" style="padding:6px 0;color:#525252">${value}</td>
      </tr>`,
    )
    .join('');

  return `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background:#f6f6f6;border-radius:16px">
    <tr><td style="padding:24px 26px;font-family:${FONT};font-size:14px;line-height:1.5">
      <p style="margin:0 0 12px;padding-bottom:12px;border-bottom:1px solid #e4e4e4;font-size:15px;font-weight:700;color:${SECONDARY}">${title}</p>
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:${FONT};font-size:14px;line-height:1.5">${rowHtml}</table>
      <p style="margin:14px 0 6px;font-weight:700;color:#3a3a3a">${TEXT[lang].fields.mensagem}</p>
      <p style="margin:0;padding:14px 16px;background:#ffffff;border-radius:12px;color:#525252">${e(data.mensagem)}</p>
    </td></tr>
  </table>`;
}

/** Shared frame: logo on top, white card, primary footer. 600px wide, inline styles for email clients. */
function layout(preheader: string, body: string): string {
  const year = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BrandsDev</title></head>
<body style="margin:0;padding:0;background:#ededed">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</span>
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background:#ededed">
    <tr><td align="center" style="padding:32px 12px">
      <table role="presentation" width="600" border="0" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden">
        <tr><td align="center" style="padding:36px 32px 28px;border-bottom:1px solid #eaeaea">
          <a href="${SITE_URL}" target="_blank"><img src="${LOGO_URL}" width="220" alt="BrandsDev" style="display:block;width:220px;max-width:100%;height:auto;border:0"></a>
        </td></tr>
        <tr><td style="padding:32px 40px 36px;font-family:${FONT};font-size:16px;line-height:1.6;color:#525252">
          ${body}
        </td></tr>
        <tr><td align="center" style="padding:22px 32px;background:${SECONDARY}">
          <a href="${SITE_URL}" target="_blank" style="font-family:${FONT};font-size:14px;color:#ffffff;text-decoration:none">&copy; ${year} <strong>BrandsDev</strong></a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/** Confirmation sent to the visitor, in the language they used on the site. */
export function visitorEmailHtml(data: ContactEmailData, lang: Lang): string {
  const t = TEXT[lang];
  return layout(
    t.thanks,
    `<p style="margin:0 0 16px">${t.greeting(e(data.nome))}</p>
     <p style="margin:0 0 28px">${t.thanks}</p>
     ${details(data, lang, t.summary)}
     ${button(`${SITE_URL}/projetos`, t.cta)}
     <p style="margin:28px 0 0">${t.signoff}<br><strong style="color:${SECONDARY}">Lucas Brandão</strong><br>BrandsDev</p>`,
  );
}

/** Notification sent to the site owner, always in Portuguese. */
export function ownerEmailHtml(data: ContactEmailData): string {
  const reply = `mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent(`Re: ${data.assunto}`)}`;
  return layout(
    `${e(data.nome)}: ${e(data.assunto)}`,
    `<p style="margin:0 0 8px;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${PRIMARY}">Novo contato pelo site</p>
     <p style="margin:0 0 28px;font-size:22px;font-weight:700;line-height:1.3;color:${SECONDARY}">${e(data.assunto)}</p>
     ${details(data, 'pt', 'Informações preenchidas no formulário')}
     ${button(reply, `Responder ${e(data.nome)}`)}
     <p style="margin:24px 0 0;font-size:13px;color:#8a8a8a">A mensagem também está em /admin/mensagens. A pessoa já recebeu uma confirmação por e-mail.</p>`,
  );
}

/**
 * Sends the visitor's confirmation and the owner's notification in one Resend batch call
 * (https://resend.com, free tier 3k emails/month). Skipped when RESEND_API_KEY isn't set.
 */
export async function sendContactEmail(env: Env, data: ContactEmailData): Promise<void> {
  if (!env.RESEND_API_KEY) return;
  const lang: Lang = data.lang === 'en' ? 'en' : 'pt';

  const response = await fetch('https://api.resend.com/emails/batch', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify([
      {
        from: env.CONTACT_FROM_EMAIL,
        to: env.CONTACT_TO_EMAIL,
        reply_to: data.email,
        subject: `Novo contato: ${data.assunto}`,
        html: ownerEmailHtml(data),
      },
      {
        from: env.CONTACT_FROM_EMAIL,
        to: data.email,
        reply_to: env.CONTACT_TO_EMAIL,
        subject: TEXT[lang].visitorSubject,
        html: visitorEmailHtml(data, lang),
      },
    ]),
  });
  // fetch doesn't throw on 4xx/5xx: surface Resend's reason (e.g. unverified domain) in the logs.
  if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`);
}
