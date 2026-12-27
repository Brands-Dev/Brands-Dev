import type { Env } from '../types';

export interface Certificate {
  id: number;
  titulo: string;
  instituicao: string;
  data: string;
  cargaHoraria: string;
  linkValidacao: string;
  arquivoUrl: string;
}

interface CertificateRow {
  id: number;
  titulo: string;
  instituicao: string;
  data: string;
  carga_horaria: string;
  link_validacao: string;
  arquivo_url: string;
}

const toCertificate = (row: CertificateRow): Certificate => ({
  id: row.id,
  titulo: row.titulo,
  instituicao: row.instituicao,
  data: row.data,
  cargaHoraria: row.carga_horaria,
  linkValidacao: row.link_validacao,
  arquivoUrl: row.arquivo_url,
});

export async function listCertificates(env: Env): Promise<Certificate[]> {
  const { results } = await env.DB.prepare('SELECT * FROM certificates ORDER BY data DESC, id DESC').all<CertificateRow>();
  return results.map(toCertificate);
}

export async function createCertificate(env: Env, c: Omit<Certificate, 'id'>): Promise<Certificate> {
  const row = await env.DB.prepare(
    `INSERT INTO certificates (titulo, instituicao, data, carga_horaria, link_validacao, arquivo_url)
     VALUES (?, ?, ?, ?, ?, ?) RETURNING *`,
  )
    .bind(c.titulo, c.instituicao, c.data, c.cargaHoraria, c.linkValidacao, c.arquivoUrl)
    .first<CertificateRow>();
  return toCertificate(row!);
}

export async function updateCertificate(env: Env, c: Certificate): Promise<boolean> {
  const result = await env.DB.prepare(
    `UPDATE certificates SET titulo = ?, instituicao = ?, data = ?, carga_horaria = ?, link_validacao = ?, arquivo_url = ?
     WHERE id = ?`,
  )
    .bind(c.titulo, c.instituicao, c.data, c.cargaHoraria, c.linkValidacao, c.arquivoUrl, c.id)
    .run();
  return result.meta.changes > 0;
}

export async function deleteCertificate(env: Env, id: number): Promise<boolean> {
  const result = await env.DB.prepare('DELETE FROM certificates WHERE id = ?').bind(id).run();
  return result.meta.changes > 0;
}
