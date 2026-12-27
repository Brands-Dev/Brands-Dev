import { Hono } from 'hono';
import type { Env } from '../types';
import { signAdminToken, timingSafeEqual, verifyAdminToken } from '../lib/auth';
import { createProject, deleteProject, slugTaken, updateProject, type Project } from '../lib/project-repo';
import {
  categoryExists,
  categoryUsage,
  createCategory,
  deleteCategory,
  listCategories,
  reorderCategories,
  updateCategory,
  type Category,
} from '../lib/category-repo';
import { deleteContact, listContacts, setContactRead } from '../lib/contact-repo';
import { createCertificate, deleteCertificate, updateCertificate, type Certificate } from '../lib/certificate-repo';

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
  if (await slugTaken(env, slug, id)) return `Já existe um projeto com o slug "${slug}".`;

  const categorias = Array.isArray(body.categorias) ? [...new Set(body.categorias.map(text).filter(Boolean))] : [];
  const known = new Set((await listCategories(env)).map((c) => c.slug));
  const unknown = categorias.filter((c) => !known.has(c));
  if (unknown.length) return `Categoria inexistente: ${unknown.join(', ')}.`;

  return {
    id,
    slug,
    titulo,
    categorias,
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

function toCategory(body: Partial<Category>, slug: string): Category | string {
  const nomePt = text(body.nomePt);
  const nomeEn = text(body.nomeEn) || nomePt;
  if (!SLUG_PATTERN.test(slug)) return 'O slug deve ter só letras minúsculas, números e hífens (ex.: react-native).';
  if (!nomePt) return 'Informe o nome da categoria.';
  return { slug, nomePt, nomeEn, ordem: Number.isFinite(body.ordem) ? Number(body.ordem) : 0 };
}

adminRoute.post('/login', async (c) => {
  // Slows down password guessing: a few attempts per minute per IP.
  const ip = c.req.header('CF-Connecting-IP') ?? 'unknown';
  if (c.env.LOGIN_LIMITER && !(await c.env.LOGIN_LIMITER.limit({ key: ip })).success) {
    return c.json({ error: 'Muitas tentativas. Aguarde um minuto e tente de novo.' }, 429);
  }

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

/* ---------- Projects ---------- */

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

/* ---------- Categories ---------- */

adminRoute.post('/categorias', async (c) => {
  const body = await c.req.json<Partial<Category>>().catch(() => ({}) as Partial<Category>);
  const category = toCategory(body, text(body.slug));
  if (typeof category === 'string') return c.json({ error: category }, 400);
  if (await categoryExists(c.env, category.slug)) {
    return c.json({ error: `Já existe uma categoria com o slug "${category.slug}".` }, 400);
  }

  await createCategory(c.env, category);
  return c.json(category, 201);
});

// Registered before /categorias/:slug so "ordem" isn't read as a slug.
adminRoute.put('/categorias/ordem', async (c) => {
  const body = await c.req.json<{ slugs?: unknown }>().catch(() => ({}) as { slugs?: unknown });
  const slugs = Array.isArray(body.slugs) ? body.slugs.filter((s): s is string => typeof s === 'string') : [];
  const current = (await listCategories(c.env)).map((category) => category.slug);
  const sameSet = slugs.length === current.length && new Set(slugs).size === slugs.length && slugs.every((s) => current.includes(s));
  if (!sameSet) return c.json({ error: 'A lista deve ter todas as categorias, uma vez cada.' }, 400);

  await reorderCategories(c.env, slugs);
  return c.body(null, 204);
});

adminRoute.put('/categorias/:slug', async (c) => {
  const body = await c.req.json<Partial<Category>>().catch(() => ({}));
  const category = toCategory(body, c.req.param('slug'));
  if (typeof category === 'string') return c.json({ error: category }, 400);

  const updated = await updateCategory(c.env, category);
  if (!updated) return c.json({ error: 'Categoria não encontrada' }, 404);
  return c.json(category);
});

adminRoute.delete('/categorias/:slug', async (c) => {
  const slug = c.req.param('slug');
  const usage = await categoryUsage(c.env, slug);
  if (usage > 0) {
    return c.json(
      { error: `Essa categoria ainda está em ${usage} projeto(s). Tire ela desses projetos antes de excluir.` },
      409,
    );
  }

  const deleted = await deleteCategory(c.env, slug);
  if (!deleted) return c.json({ error: 'Categoria não encontrada' }, 404);
  return c.body(null, 204);
});

/* ---------- Contact messages ---------- */

// Links end up in href attributes: allow only web addresses or files from our own bucket.
const SAFE_URL = /^(https:\/\/|\/api\/uploads\/)/;

/** Validates an admin payload into a certificate, or returns the error to show. */
function toCertificate(body: Partial<Certificate>): Omit<Certificate, 'id'> | string {
  const c = {
    titulo: text(body.titulo),
    instituicao: text(body.instituicao),
    data: text(body.data),
    cargaHoraria: text(body.cargaHoraria),
    linkValidacao: text(body.linkValidacao),
    arquivoUrl: text(body.arquivoUrl),
  };
  if (!c.titulo || !c.instituicao) return 'Informe o nome do curso e a instituição.';
  if (c.data && !/^\d{4}(-\d{2})?$/.test(c.data)) return 'Data inválida: use mês e ano.';
  for (const url of [c.linkValidacao, c.arquivoUrl]) {
    if (url && !SAFE_URL.test(url)) return 'Os links precisam começar com https://';
  }
  if (Object.values(c).some((v) => v.length > 500)) return 'Algum campo está muito longo.';
  return c;
}

adminRoute.post('/certificados', async (c) => {
  const body = await c.req.json<Partial<Certificate>>().catch(() => ({}));
  const certificate = toCertificate(body);
  if (typeof certificate === 'string') return c.json({ error: certificate }, 400);
  return c.json(await createCertificate(c.env, certificate), 201);
});

adminRoute.put('/certificados/:id', async (c) => {
  const body = await c.req.json<Partial<Certificate>>().catch(() => ({}));
  const certificate = toCertificate(body);
  if (typeof certificate === 'string') return c.json({ error: certificate }, 400);
  const id = Number(c.req.param('id'));
  if (!(await updateCertificate(c.env, { ...certificate, id }))) return c.json({ error: 'Certificado não encontrado' }, 404);
  return c.json({ ...certificate, id });
});

adminRoute.delete('/certificados/:id', async (c) => {
  if (!(await deleteCertificate(c.env, Number(c.req.param('id'))))) return c.json({ error: 'Certificado não encontrado' }, 404);
  return c.body(null, 204);
});

adminRoute.get('/mensagens', async (c) => c.json(await listContacts(c.env)));

adminRoute.patch('/mensagens/:id', async (c) => {
  const { lida } = await c.req.json<{ lida?: boolean }>().catch(() => ({ lida: undefined }));
  if (typeof lida !== 'boolean') return c.json({ error: 'Envie { "lida": true | false }.' }, 400);

  const updated = await setContactRead(c.env, Number(c.req.param('id')), lida);
  if (!updated) return c.json({ error: 'Mensagem não encontrada' }, 404);
  return c.json({ status: 'ok' });
});

adminRoute.delete('/mensagens/:id', async (c) => {
  const deleted = await deleteContact(c.env, Number(c.req.param('id')));
  if (!deleted) return c.json({ error: 'Mensagem não encontrada' }, 404);
  return c.body(null, 204);
});

/* ---------- Uploads ---------- */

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

  const base = c.env.R2_PUBLIC_URL || '/api/uploads';
  return c.json({ key, url: `${base}/${key}` }, 201);
});
