import { Hono } from 'hono';
import type { Env } from '../types';
import { signAdminToken, timingSafeEqual, verifyAdminToken } from '../lib/auth';
import {
  createProject,
  deleteProject,
  invalidateCache,
  listProjects,
  updateProject,
  type Project,
} from '../lib/project-repo';

export const adminRoute = new Hono<{ Bindings: Env }>();

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UPLOAD_MAX_BYTES = 10 * 1024 * 1024;
const UPLOAD_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf'];

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** Validates an admin payload into a Project, or returns the error to show. */
async function toProject(env: Env, body: Partial<Project>, id: string): Promise<Project | string> {
  const titulo = text(body.titulo);
  const slug = text(body.slug);

  if (!titulo) return 'Informe o título do projeto.';
  if (!SLUG_PATTERN.test(slug)) return 'O slug deve ter só letras minúsculas, números e hífens (ex.: meu-projeto).';

  const existing = await listProjects(env);
  if (existing.some((p) => p.slug === slug && p.id !== id)) return `Já existe um projeto com o slug "${slug}".`;

  return {
    id,
    slug,
    titulo,
    categorias: Array.isArray(body.categorias) ? body.categorias.map(text).filter(Boolean) : [],
    tipoServico: text(body.tipoServico),
    tecnologiaPrincipal: text(body.tecnologiaPrincipal),
    ano: text(body.ano),
    descricaoCurta: text(body.descricaoCurta),
    descricao: text(body.descricao),
    conteudo: typeof body.conteudo === 'string' ? body.conteudo : '',
    imagemCapaUrl: text(body.imagemCapaUrl),
    imagemThumbnailUrl: text(body.imagemThumbnailUrl),
    linkProjeto: text(body.linkProjeto),
    destaque: body.destaque === true,
  };
}

adminRoute.post('/login', async (c) => {
  const { username, password } = await c.req
    .json<{ username?: string; password?: string }>()
    .catch(() => ({ username: '', password: '' }));

  const validUser = username === c.env.ADMIN_USERNAME;
  const validPass = !!password && !!c.env.ADMIN_PASSWORD && timingSafeEqual(password, c.env.ADMIN_PASSWORD);

  if (!validUser || !validPass) {
    return c.json({ error: 'Usuário ou senha inválidos.' }, 401);
  }

  const token = await signAdminToken(c.env, username!);
  return c.json({ token });
});

adminRoute.use('/*', async (c, next) => {
  const authHeader = c.req.header('Authorization') ?? '';
  const token = authHeader.replace('Bearer ', '');
  const valid = token && (await verifyAdminToken(c.env, token));

  if (!valid) return c.json({ error: 'Não autorizado' }, 401);
  await next();
});

adminRoute.post('/projetos', async (c) => {
  const body = await c.req.json<Partial<Project>>().catch(() => ({}));
  const project = await toProject(c.env, body, crypto.randomUUID());
  if (typeof project === 'string') return c.json({ error: project }, 400);

  await createProject(c.env, project);
  return c.json(project, 201);
});

adminRoute.put('/projetos/:id', async (c) => {
  const body = await c.req.json<Partial<Project>>().catch(() => ({}));
  const project = await toProject(c.env, body, c.req.param('id'));
  if (typeof project === 'string') return c.json({ error: project }, 400);

  const updated = await updateProject(c.env, project);
  if (!updated) return c.json({ error: 'Projeto não encontrado' }, 404);

  return c.json(project);
});

adminRoute.delete('/projetos/:id', async (c) => {
  const deleted = await deleteProject(c.env, c.req.param('id'));
  if (!deleted) return c.json({ error: 'Projeto não encontrado' }, 404);
  return c.body(null, 204);
});

adminRoute.post('/cache/revalidate', async (c) => {
  await invalidateCache(c.env);
  return c.json({ status: 'ok' });
});

adminRoute.post('/upload', async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('file');

  if (!(file instanceof File)) {
    return c.json({ error: 'Envie um arquivo no campo "file".' }, 400);
  }
  if (!UPLOAD_TYPES.includes(file.type)) {
    return c.json({ error: 'Formato não permitido. Envie PNG, JPG, WEBP, GIF, SVG ou PDF.' }, 400);
  }
  if (file.size > UPLOAD_MAX_BYTES) {
    return c.json({ error: 'Arquivo maior que 10 MB.' }, 400);
  }

  const key = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
  await c.env.UPLOADS.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });

  // Absolute URL: a bare "/uploads/..." would resolve against the site, not this Worker.
  const base = c.env.R2_PUBLIC_URL || `${new URL(c.req.url).origin}/uploads`;
  return c.json({ key, url: `${base}/${key}` }, 201);
});
