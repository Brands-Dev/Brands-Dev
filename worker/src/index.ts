import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Env } from './types';
import { projetosRoute } from './routes/projetos';
import { contatoRoute } from './routes/contato';
import { adminRoute } from './routes/admin';
import { listCategories } from './lib/category-repo';

const app = new Hono<{ Bindings: Env }>();

app.use('*', async (c, next) => {
  const allowed = c.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
  return cors({ origin: allowed, allowHeaders: ['Content-Type', 'Authorization'] })(c, next);
});

app.get('/', (c) => c.json({ status: 'ok', service: 'brandsdev-api' }));

// Public runtime config for the frontend. The Turnstile site key is public by design
// (it ends up in the page); keeping it here means both keys are configured in one place.
app.get('/api/config', (c) => c.json({ turnstileSiteKey: c.env.TURNSTILE_SITE_KEY ?? '' }));

app.get('/uploads/:key', async (c) => {
  const object = await c.env.UPLOADS.get(c.req.param('key'));
  if (!object) return c.notFound();

  return new Response(object.body, {
    headers: {
      'Content-Type': object.httpMetadata?.contentType ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
});

app.get('/api/categorias', async (c) => c.json(await listCategories(c.env)));
app.route('/api/projetos', projetosRoute);
app.route('/api/contato', contatoRoute);
app.route('/api/admin', adminRoute);

export default app;
