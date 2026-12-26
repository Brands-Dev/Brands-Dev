import { Hono } from 'hono';
import type { Env } from '../types';
import { signAdminToken, timingSafeEqual, verifyAdminToken } from '../lib/auth';
import { createProject, invalidateCache, updateProject, type Project } from '../lib/project-repo';

export const adminRoute = new Hono<{ Bindings: Env }>();

adminRoute.post('/login', async (c) => {
  const { username, password } = await c.req
    .json<{ username?: string; password?: string }>()
    .catch(() => ({ username: '', password: '' }));

  const validUser = username === c.env.ADMIN_USERNAME;
  const validPass = !!password && timingSafeEqual(password, c.env.ADMIN_PASSWORD);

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
  const body = await c.req.json<Partial<Project>>();

  if (!body.slug || !body.titulo) {
    return c.json({ error: 'slug e titulo são obrigatórios' }, 400);
  }

  const project: Project = {
    id: crypto.randomUUID(),
    slug: body.slug,
    titulo: body.titulo,
    categorias: body.categorias ?? [],
    tipoServico: body.tipoServico ?? '',
    tecnologiaPrincipal: body.tecnologiaPrincipal ?? '',
    ano: body.ano ?? '',
    descricaoCurta: body.descricaoCurta ?? '',
    descricao: body.descricao ?? '',
    conteudo: body.conteudo ?? '',
    imagemCapaUrl: body.imagemCapaUrl ?? '',
    imagemThumbnailUrl: body.imagemThumbnailUrl ?? '',
    linkProjeto: body.linkProjeto ?? '',
    destaque: body.destaque ?? false,
  };

  await createProject(c.env, project);
  return c.json(project, 201);
});

adminRoute.put('/projetos/:id', async (c) => {
  const body = await c.req.json<Project>();
  body.id = c.req.param('id');

  const updated = await updateProject(c.env, body);
  if (!updated) return c.json({ error: 'Projeto não encontrado' }, 404);

  return c.json(body);
});

adminRoute.post('/cache/revalidate', async (c) => {
  await invalidateCache(c.env);
  return c.json({ status: 'ok' });
});

adminRoute.post('/upload', async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('file');

  if (!(file instanceof File)) {
    return c.json({ error: 'Envie um arquivo no campo "file"' }, 400);
  }

  const key = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
  await c.env.UPLOADS.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });

  const url = c.env.R2_PUBLIC_URL ? `${c.env.R2_PUBLIC_URL}/${key}` : `/uploads/${key}`;
  return c.json({ key, url }, 201);
});
