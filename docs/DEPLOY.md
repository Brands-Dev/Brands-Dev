# Deploy em produção (Cloudflare)

## Visão geral

```
Site Angular (raiz do repo)     ──► Cloudflare Pages    brandsdev.com.br
API (pasta worker/)             ──► Cloudflare Worker   api.brandsdev.com.br
Projetos, categorias, mensagens ──► Cloudflare D1       banco "brandsdev"
Imagens enviadas pelo painel    ──► Cloudflare R2       cdn.brandsdev.com.br
Captcha do contato              ──► Cloudflare Turnstile
E-mail de aviso (opcional)      ──► Resend
```

São dois deploys separados: o Pages publica só arquivos estáticos (o Angular
compilado) e não roda código de servidor; quem fala com o D1 e o R2 é o Worker.
Por isso o Worker fica em `worker/`, com o próprio `package.json` e
`wrangler.toml`, e o site chama a API em `https://api.brandsdev.com.br`.

Tudo roda nos planos gratuitos para o volume de um portfólio.

## O que já está pronto no `worker/wrangler.toml`

- Banco D1 `brandsdev` (com o `database_id` da conta).
- Bucket R2 `brandsdev-uploads`, com `R2_PUBLIC_URL = https://cdn.brandsdev.com.br`.
- Domínio da API: `api.brandsdev.com.br` (`custom_domain`). A Cloudflare cria o
  registro DNS no deploy. Se já existir um registro `api` no DNS, apague antes.
- `ALLOWED_ORIGINS`: `brandsdev.com.br`, `www.brandsdev.com.br` e
  `brandsdev-front.pages.dev`. Se o projeto do Pages tiver outro nome, troque aqui.

O Worker não usa KV: o D1 já é rápido o bastante para isso. Um namespace KV
criado antes pode ser apagado ou deixado lá (não custa nada).

No local, `worker/.dev.vars` sobrescreve `ALLOWED_ORIGINS` e `R2_PUBLIC_URL`,
então o `npm run dev` continua usando localhost.

## 1. Login no Wrangler (uma vez por computador)

```powershell
cd worker
npx wrangler login
```

## 2. Publicar o Worker

```powershell
cd worker
npm run deploy
```

Isso faz duas coisas: cria as tabelas no D1 de produção e carrega os 10
projetos e as 5 categorias (`wrangler d1 migrations apply brandsdev --remote`),
e depois publica o Worker. Confirme com `y` quando ele perguntar das migrations.

`wrangler d1 execute` não depende do Worker estar no ar, só do `database_id`
certo no `wrangler.toml` e de rodar dentro da pasta `worker`:

```powershell
npx wrangler d1 execute brandsdev --remote --command "SELECT slug, titulo FROM projects"
```

## 3. Secrets (depois que o Worker existe)

Cada comando pergunta o valor; nada vai para o código:

```powershell
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put JWT_SECRET
npx wrangler secret put TURNSTILE_SITE_KEY
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put RESEND_API_KEY
```

- `JWT_SECRET`: qualquer texto aleatório longo (ex.: gere uma senha de 64 caracteres).
- Turnstile: Cloudflare Dashboard → Turnstile → Add widget, modo **Managed**,
  hostnames `brandsdev.com.br`, `www.brandsdev.com.br` e `brandsdev-front.pages.dev`.
- `RESEND_API_KEY` é opcional: sem ela as mensagens ficam salvas no D1 e aparecem
  em `/admin/mensagens`, só não chega o e-mail de aviso.

Cada `secret put` já vale na hora, sem novo deploy. Até as chaves do Turnstile
estarem configuradas, o formulário de contato recusa os envios.

Para conferir a API: abra `https://api.brandsdev.com.br/api/projetos`.

## 4. Publicar o site (Cloudflare Pages)

**Sem GitHub (upload direto)**, na raiz do repositório:

```powershell
npm run build
npx wrangler pages deploy dist/frontend/browser --project-name brandsdev-front
```

Na primeira vez ele cria o projeto e publica em `https://brandsdev-front.pages.dev`.
Repita os dois comandos a cada mudança.

**Com GitHub (deploy a cada push)**: Cloudflare Dashboard → Workers & Pages →
Create → Pages → Connect to Git, com este repositório:

| Campo            | Valor                   |
|------------------|-------------------------|
| Root directory   | (vazio, raiz do repo)   |
| Build command    | `npm run build`         |
| Build output dir | `dist/frontend/browser` |

O build inclui a pasta `uploads/` (imagens dos projetos atuais e CV) e o
`_redirects` que faz as rotas do Angular funcionarem ao recarregar a página.

## 5. Domínio final

Enquanto testa, use `brandsdev-front.pages.dev`. Para substituir o site PHP:

1. Pages → projeto → Custom domains → adicionar `brandsdev.com.br` e `www.brandsdev.com.br`.
2. Isso aponta o DNS para o Pages. O site PHP (repositório `BrandsDeveloper/BrandsDev`)
   para de receber tráfego, e o deploy por rsync de lá pode ser desativado.

## Mudanças no banco depois do primeiro deploy

Crie uma migration nova (não edite as antigas, que já foram aplicadas em produção):

```powershell
cd worker
npx wrangler d1 migrations create brandsdev descricao-da-mudanca
```

Escreva o SQL no arquivo criado em `worker/migrations/`. O `npm run dev` aplica no
banco local e o `npm run deploy` aplica em produção.

## Variáveis — resumo

| Nome                   | Onde                              | Secreta? |
|------------------------|-----------------------------------|----------|
| `ALLOWED_ORIGINS`      | `wrangler.toml` [vars]            | não      |
| `ADMIN_USERNAME`       | `wrangler.toml` [vars]            | não      |
| `CONTACT_TO_EMAIL`     | `wrangler.toml` [vars]            | não      |
| `R2_PUBLIC_URL`        | `wrangler.toml` [vars]            | não      |
| `ADMIN_PASSWORD`       | `wrangler secret put`             | sim      |
| `JWT_SECRET`           | `wrangler secret put`             | sim      |
| `TURNSTILE_SITE_KEY`   | `wrangler secret put`             | pública, mas guardada junto |
| `TURNSTILE_SECRET_KEY` | `wrangler secret put`             | sim      |
| `RESEND_API_KEY`       | `wrangler secret put`             | sim      |
| Banco `DB` (D1)        | `wrangler.toml` [[d1_databases]]  | —        |
| Bucket `UPLOADS` (R2)  | `wrangler.toml` [[r2_buckets]]    | —        |
