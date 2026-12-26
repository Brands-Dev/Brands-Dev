# Deploy em produção (Cloudflare)

## Visão geral da arquitetura

```
Angular (estático)            ──► Cloudflare Pages      (grátis)
Worker (API)                  ──► Cloudflare Workers    (grátis até 100k req/dia)
Projetos, categorias, contatos ──► Cloudflare D1         (grátis: 5 GB, 5M leituras e 100k escritas/dia)
Imagens/documentos            ──► Cloudflare R2         (grátis até 10 GB, sem taxa de saída)
Captcha do contato            ──► Cloudflare Turnstile  (grátis, ilimitado)
E-mail de aviso de contato    ──► Resend                (grátis até 3k e-mails/mês)
```

Tudo roda nos planos gratuitos para o volume de um portfólio pessoal, e tudo
fica na Cloudflare (o Resend é opcional).

## 0. Pré-requisito: domínio no Cloudflare

Se `brandsdev.com.br` ainda não estiver com os name servers apontando para a
Cloudflare, faça isso primeiro (Cloudflare Dashboard → Add a site). Dá para
testar tudo antes nos subdomínios `*.workers.dev` / `*.pages.dev`.

## 1. Instalar e autenticar o Wrangler

```powershell
cd worker
npx wrangler login
```

## 2. Criar o banco D1

```powershell
npx wrangler d1 create brandsdev
```

Copie o `database_id` que ele imprime para `worker/wrangler.toml`, no lugar de
`REPLACE_WITH_D1_DATABASE_ID`. As tabelas e os dados iniciais (os 10 projetos e
as 5 categorias do site atual) estão em `worker/migrations/` e são aplicados
pelo próprio deploy (passo 8), com `wrangler d1 migrations apply --remote`.

Para consultar o banco de produção quando precisar:

```powershell
npx wrangler d1 execute brandsdev --remote --command "SELECT slug, titulo FROM projects"
```

O dia a dia (projetos, categorias, mensagens) é todo pelo painel `/admin`.

## 3. Criar o bucket R2 (imagens e documentos)

```powershell
npx wrangler r2 bucket create brandsdev-uploads
```

Para servir as imagens sem gastar invocação do Worker (e com cache de CDN):
Cloudflare Dashboard → R2 → `brandsdev-uploads` → Settings → **Connect Domain**
(ex.: `cdn.brandsdev.com.br`). Depois coloque essa URL em `R2_PUBLIC_URL` no
`wrangler.toml` (passo 7). Se deixar vazio, o próprio Worker serve as imagens em
`/uploads/<arquivo>` (funciona, só consome uma invocação por imagem).

## 4. Cloudflare Turnstile (captcha do formulário de contato)

Cloudflare Dashboard → Turnstile → Add widget → hostnames: `brandsdev.com.br`,
`www.brandsdev.com.br` (e o `*.pages.dev`, se for testar lá) → modo **Managed** →
copie a **Site Key** e a **Secret Key**. As duas ficam como secret do Worker:

```powershell
npx wrangler secret put TURNSTILE_SITE_KEY
npx wrangler secret put TURNSTILE_SECRET_KEY
```

O formulário busca a Site Key em `GET /api/config`; a Secret Key só é usada no
Worker, para validar o token em `POST /api/contato`.

## 5. Admin e tokens

```powershell
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put JWT_SECRET
# JWT_SECRET: qualquer string aleatória longa, ex. saída de `openssl rand -hex 32`
```

## 6. E-mail de aviso (opcional, Resend)

Crie conta em [resend.com](https://resend.com), verifique o domínio
`brandsdev.com.br` (registros DNS na Cloudflare) e gere uma API key:

```powershell
npx wrangler secret put RESEND_API_KEY
```

Sem isso, as mensagens continuam salvas no D1 e aparecem em `/admin/mensagens`;
só não chega o e-mail de aviso.

## 7. Ajustar os `vars` de produção

Em `worker/wrangler.toml`, antes de publicar:

```toml
[vars]
ALLOWED_ORIGINS = "https://brandsdev.com.br,https://www.brandsdev.com.br"
ADMIN_USERNAME = "admin"
CONTACT_TO_EMAIL = "contato@brandsdev.com"
R2_PUBLIC_URL = "https://cdn.brandsdev.com.br"
```

Não declare em `[vars]` nada que também seja secret (uma var e uma secret com o
mesmo nome conflitam no deploy).

## 8. Deploy do Worker

```powershell
cd worker
npm run deploy
```

Isso aplica as migrations pendentes no D1 de produção e publica o Worker. Ele
imprime a URL (`https://brandsdev-api.<sua-conta>.workers.dev`). Para usar um
domínio próprio: Cloudflare Dashboard → Workers → Routes → `api.brandsdev.com.br/*`.

Atualize `frontend/src/environments/environment.ts` → `apiBaseUrl` com essa URL
final e faça commit.

## 9. Deploy do Frontend (Cloudflare Pages)

Cloudflare Dashboard → Workers & Pages → Create → Pages → **Connect to Git**,
selecionando este repositório. Configuração do build:

| Campo              | Valor                  |
|--------------------|------------------------|
| Root directory     | `frontend`             |
| Build command      | `npm run build`        |
| Build output dir   | `dist/frontend/browser`|

O build copia a pasta `uploads/` da raiz do repositório para o site. A cada push
no `main`, a Cloudflare builda e publica sozinha.

## 10. Domínio final

Enquanto testa, use o subdomínio `*.pages.dev`. Quando estiver pronto para
substituir o PHP:

1. Workers & Pages → seu projeto Pages → Custom domains → adicionar
   `brandsdev.com.br` e `www.brandsdev.com.br`.
2. Isso muda o DNS para o Pages: o site PHP (repositório
   `BrandsDeveloper/BrandsDev`) para de receber tráfego, e o deploy por rsync de lá
   (`.github/workflows/main.yml`) pode ser desativado.

## Mudanças no banco depois do primeiro deploy

Para alterar tabelas, crie uma migration nova (não edite as antigas, que já
foram aplicadas em produção):

```powershell
npx wrangler d1 migrations create brandsdev descricao-da-mudanca
```

Escreva o SQL no arquivo criado em `worker/migrations/`. O `npm run dev` aplica
no banco local e o `npm run deploy` aplica em produção.

## Variáveis de ambiente — resumo

| Nome                   | Onde                        | Secreta? |
|------------------------|-----------------------------|----------|
| `ALLOWED_ORIGINS`      | `wrangler.toml` [vars]      | não      |
| `ADMIN_USERNAME`       | `wrangler.toml` [vars]      | não      |
| `CONTACT_TO_EMAIL`     | `wrangler.toml` [vars]      | não      |
| `R2_PUBLIC_URL`        | `wrangler.toml` [vars]      | não      |
| `ADMIN_PASSWORD`       | `wrangler secret put`       | sim      |
| `JWT_SECRET`           | `wrangler secret put`       | sim      |
| `TURNSTILE_SITE_KEY`   | `wrangler secret put`       | pública, mas guardada junto |
| `TURNSTILE_SECRET_KEY` | `wrangler secret put`       | sim      |
| `RESEND_API_KEY`       | `wrangler secret put`       | sim      |
| Banco `DB` (D1)        | `wrangler.toml` [[d1_databases]] | —   |
| Bucket `UPLOADS` (R2)  | `wrangler.toml` [[r2_buckets]]   | —   |
