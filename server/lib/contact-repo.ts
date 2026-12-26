import type { Env } from '../types';

export interface ContactInput {
  nome: string;
  email: string;
  tel: string;
  assunto: string;
  motivo: string;
  encontrou: string;
  mensagem: string;
}

export interface ContactMessage extends ContactInput {
  id: number;
  lida: boolean;
  criadoEm: string;
}

interface ContactRow {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  motivo: string;
  onde_encontrou: string;
  assunto: string;
  mensagem: string;
  lida: number;
  criado_em: string;
}

export async function saveContact(env: Env, c: ContactInput): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO contacts (nome, email, telefone, motivo, onde_encontrou, assunto, mensagem)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(c.nome, c.email, c.tel, c.motivo, c.encontrou, c.assunto, c.mensagem)
    .run();
}

export async function listContacts(env: Env): Promise<ContactMessage[]> {
  const { results } = await env.DB.prepare('SELECT * FROM contacts ORDER BY criado_em DESC, id DESC').all<ContactRow>();
  return results.map((r) => ({
    id: r.id,
    nome: r.nome,
    email: r.email,
    tel: r.telefone,
    motivo: r.motivo,
    encontrou: r.onde_encontrou,
    assunto: r.assunto,
    mensagem: r.mensagem,
    lida: r.lida === 1,
    // D1 stores UTC "YYYY-MM-DD HH:MM:SS"; make it unambiguous ISO for the browser.
    criadoEm: `${r.criado_em.replace(' ', 'T')}Z`,
  }));
}

export async function setContactRead(env: Env, id: number, lida: boolean): Promise<boolean> {
  const result = await env.DB.prepare('UPDATE contacts SET lida = ? WHERE id = ?').bind(lida ? 1 : 0, id).run();
  return result.meta.changes > 0;
}

export async function deleteContact(env: Env, id: number): Promise<boolean> {
  const result = await env.DB.prepare('DELETE FROM contacts WHERE id = ?').bind(id).run();
  return result.meta.changes > 0;
}
