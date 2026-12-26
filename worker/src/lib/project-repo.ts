import type { Env } from '../types';

export interface Project {
  id: string;
  slug: string;
  titulo: string;
  categorias: string[];
  tipoServico: string;
  tecnologiaPrincipal: string;
  ano: string;
  descricaoCurta: string;
  descricao: string;
  conteudo: string;
  imagemCapaUrl: string;
  imagemThumbnailUrl: string;
  linkProjeto: string;
  destaque: boolean;
}

interface ProjectRow {
  id: string;
  slug: string;
  titulo: string;
  categorias: string;
  tipo_servico: string;
  tecnologia_principal: string;
  ano: string;
  descricao_curta: string;
  descricao: string;
  conteudo: string;
  imagem_capa_url: string;
  imagem_thumbnail_url: string;
  link_projeto: string;
  destaque: number;
}

const toProject = (row: ProjectRow): Project => ({
  id: row.id,
  slug: row.slug,
  titulo: row.titulo,
  categorias: JSON.parse(row.categorias) as string[],
  tipoServico: row.tipo_servico,
  tecnologiaPrincipal: row.tecnologia_principal,
  ano: row.ano,
  descricaoCurta: row.descricao_curta,
  descricao: row.descricao,
  conteudo: row.conteudo,
  imagemCapaUrl: row.imagem_capa_url,
  imagemThumbnailUrl: row.imagem_thumbnail_url,
  linkProjeto: row.link_projeto,
  destaque: row.destaque === 1,
});

const values = (p: Project) => [
  p.slug,
  p.titulo,
  JSON.stringify(p.categorias),
  p.tipoServico,
  p.tecnologiaPrincipal,
  p.ano,
  p.descricaoCurta,
  p.descricao,
  p.conteudo,
  p.imagemCapaUrl,
  p.imagemThumbnailUrl,
  p.linkProjeto,
  p.destaque ? 1 : 0,
];

// Newest year first, then most recently created, like the old `ORDER BY dt_criacao DESC`.
const ORDER = 'ORDER BY CAST(ano AS INTEGER) DESC, criado_em DESC, rowid ASC';

export async function listProjects(env: Env): Promise<Project[]> {
  const { results } = await env.DB.prepare(`SELECT * FROM projects ${ORDER}`).all<ProjectRow>();
  return results.map(toProject);
}

export async function getProjectBySlug(env: Env, slug: string): Promise<Project | undefined> {
  const row = await env.DB.prepare('SELECT * FROM projects WHERE slug = ?').bind(slug).first<ProjectRow>();
  return row ? toProject(row) : undefined;
}

export async function slugTaken(env: Env, slug: string, exceptId: string): Promise<boolean> {
  const row = await env.DB.prepare('SELECT 1 FROM projects WHERE slug = ? AND id <> ?').bind(slug, exceptId).first();
  return row !== null;
}

export async function createProject(env: Env, project: Project): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO projects (slug, titulo, categorias, tipo_servico, tecnologia_principal, ano, descricao_curta,
       descricao, conteudo, imagem_capa_url, imagem_thumbnail_url, link_projeto, destaque, id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(...values(project), project.id)
    .run();
}

export async function updateProject(env: Env, project: Project): Promise<boolean> {
  const result = await env.DB.prepare(
    `UPDATE projects SET slug = ?, titulo = ?, categorias = ?, tipo_servico = ?, tecnologia_principal = ?, ano = ?,
       descricao_curta = ?, descricao = ?, conteudo = ?, imagem_capa_url = ?, imagem_thumbnail_url = ?,
       link_projeto = ?, destaque = ?
     WHERE id = ?`,
  )
    .bind(...values(project), project.id)
    .run();
  return result.meta.changes > 0;
}

export async function deleteProject(env: Env, id: string): Promise<boolean> {
  const result = await env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(id).run();
  return result.meta.changes > 0;
}
