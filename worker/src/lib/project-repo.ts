import type { Env } from '../types';
import { appendRow, deleteRow, readRange, sheetsConfigured, updateRow } from './sheets';
import { SEED_PROJECTS } from '../seed';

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

const SHEET_RANGE = 'Projetos!A2:N';
const CACHE_KEY = 'projects:list';
const CACHE_TTL_SECONDS = 300;

const rowId = (row: string[]) => row[0] || row[1];

function rowToProject(row: string[]): Project {
  const [
    id,
    slug,
    titulo,
    categorias,
    tipoServico,
    tecnologiaPrincipal,
    ano,
    descricaoCurta,
    descricao,
    imagemCapaUrl,
    imagemThumbnailUrl,
    linkProjeto,
    destaque,
    conteudo,
  ] = row;

  return {
    // Rows typed straight into the sheet may have no id: the slug identifies them then.
    id: id || slug || '',
    slug: slug ?? '',
    titulo: titulo ?? '',
    categorias: (categorias ?? '').split(',').map((c) => c.trim()).filter(Boolean),
    tipoServico: tipoServico ?? '',
    tecnologiaPrincipal: tecnologiaPrincipal ?? '',
    ano: ano ?? '',
    descricaoCurta: descricaoCurta ?? '',
    descricao: descricao ?? '',
    imagemCapaUrl: imagemCapaUrl ?? '',
    imagemThumbnailUrl: imagemThumbnailUrl ?? '',
    linkProjeto: linkProjeto ?? '',
    destaque: (destaque ?? '').toUpperCase() === 'TRUE',
    conteudo: conteudo ?? '',
  };
}

function projectToRow(project: Project): unknown[] {
  return [
    project.id,
    project.slug,
    project.titulo,
    project.categorias.join(','),
    project.tipoServico,
    project.tecnologiaPrincipal,
    project.ano,
    project.descricaoCurta,
    project.descricao,
    project.imagemCapaUrl,
    project.imagemThumbnailUrl,
    project.linkProjeto,
    project.destaque ? 'TRUE' : 'FALSE',
    project.conteudo,
  ];
}

// Newest year first, like the old `ORDER BY dt_criacao DESC`; same-year projects keep
// their sheet order, so new rows appended in a year show after that year's older ones.
const byYearDesc = (projects: Project[]) =>
  [...projects].sort((a, b) => (Number(b.ano) || 0) - (Number(a.ano) || 0));

export async function listProjects(env: Env): Promise<Project[]> {
  if (!sheetsConfigured(env)) {
    return byYearDesc(SEED_PROJECTS);
  }

  const cached = await env.PROJECTS_CACHE.get(CACHE_KEY, 'json');
  if (cached) return cached as Project[];

  const rows = await readRange(env, SHEET_RANGE);
  const projects = byYearDesc(rows.filter((row) => row[1]).map(rowToProject));

  await env.PROJECTS_CACHE.put(CACHE_KEY, JSON.stringify(projects), {
    expirationTtl: CACHE_TTL_SECONDS,
  });

  return projects;
}

export async function getProjectBySlug(env: Env, slug: string): Promise<Project | undefined> {
  const projects = await listProjects(env);
  return projects.find((p) => p.slug === slug);
}

export async function invalidateCache(env: Env): Promise<void> {
  await env.PROJECTS_CACHE.delete(CACHE_KEY);
}

export async function createProject(env: Env, project: Project): Promise<void> {
  if (!sheetsConfigured(env)) {
    SEED_PROJECTS.push(project);
    return;
  }

  await appendRow(env, SHEET_RANGE, projectToRow(project));
  await invalidateCache(env);
}

export async function updateProject(env: Env, project: Project): Promise<boolean> {
  if (!sheetsConfigured(env)) {
    const index = SEED_PROJECTS.findIndex((p) => p.id === project.id);
    if (index === -1) return false;
    SEED_PROJECTS[index] = project;
    return true;
  }

  const rows = await readRange(env, SHEET_RANGE);
  const rowIndex = rows.findIndex((row) => rowId(row) === project.id);
  if (rowIndex === -1) return false;

  // +2: range starts at row 2 (header is row 1), rowIndex is 0-based.
  const targetRange = `Projetos!A${rowIndex + 2}:N${rowIndex + 2}`;
  await updateRow(env, targetRange, projectToRow(project));
  await invalidateCache(env);
  return true;
}

export async function deleteProject(env: Env, id: string): Promise<boolean> {
  if (!sheetsConfigured(env)) {
    const index = SEED_PROJECTS.findIndex((p) => p.id === id);
    if (index === -1) return false;
    SEED_PROJECTS.splice(index, 1);
    return true;
  }

  const rows = await readRange(env, SHEET_RANGE);
  const rowIndex = rows.findIndex((row) => rowId(row) === id);
  if (rowIndex === -1) return false;

  await deleteRow(env, 'Projetos', rowIndex + 2);
  await invalidateCache(env);
  return true;
}
