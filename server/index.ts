import { Hono } from 'hono';
import type { Env } from './types';
import { projetosRoute } from './routes/projetos';
import { contatoRoute } from './routes/contato';
import { adminRoute } from './routes/admin';
import { listCategories } from './lib/category-repo';
import { listCertificates } from './lib/certificate-repo';
import { ageOn, todayInBrazil } from './lib/age';

const app = new Hono<{ Bindings: Env }>();

// The site and the API share one origin (static assets + /api on the same Worker), so no CORS.

// Public runtime config for the frontend. The Turnstile site key is public by design
// (it ends up in the page); keeping it here means both keys are configured in one place.
// The birth date is a Worker secret: only the computed age leaves the server.
app.get('/api/config', (c) =>
  c.json({
    turnstileSiteKey: c.env.TURNSTILE_SITE_KEY ?? '',
    idade: c.env.BIRTH_DATE ? ageOn(c.env.BIRTH_DATE, todayInBrazil()) : null,
  }),
);

// Uploads served by the Worker when R2_PUBLIC_URL is empty (local dev).
app.get('/api/uploads/:key', async (c) => {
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
app.get('/api/certificados', async (c) => c.json(await listCertificates(c.env)));
app.route('/api/projetos', projetosRoute);
app.route('/api/contato', contatoRoute);
app.route('/api/admin', adminRoute);

export default app;
