import { Hono } from 'hono';
import type { Env } from '../types';
import { getProjectBySlug, listProjects } from '../lib/project-repo';

export const projetosRoute = new Hono<{ Bindings: Env }>();

projetosRoute.get('/', async (c) => {
  const categoria = c.req.query('categoria');
  const projects = await listProjects(c.env);
  const filtered = categoria
    ? projects.filter((p) => p.categorias.includes(categoria))
    : projects;
  return c.json(filtered);
});

projetosRoute.get('/:slug', async (c) => {
  const project = await getProjectBySlug(c.env, c.req.param('slug'));
  if (!project) return c.json({ error: 'Projeto não encontrado' }, 404);
  return c.json(project);
});
