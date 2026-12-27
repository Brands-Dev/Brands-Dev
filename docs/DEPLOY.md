# Deploy em produção (Cloudflare)

## Visão geral

```
Site Angular + API (/api)       ──► 1 Cloudflare Worker "brandsdev"
Projetos, categorias, mensagens ──► Cloudflare D1  (banco "brandsdev")
Imagens enviadas pelo painel    ──► Cloudflare R2  (cdn.brandsdev.com.br)
Captcha do contato              ──► Cloudflare Turnstile
E-mail de aviso (opcional)      ──► Resend
```

O Worker serve o Angular compilado como arquivos estáticos (sem rodar código,
sem custo por acesso) e só executa o código de `server/` para `/api/*`. Site e
API ficam no mesmo domínio: não há subdomínio de API, CORS nem Cloudflare Pages.
Tudo roda nos planos gratuitos para o volume de um portfólio.

O que já está em `wrangler.toml`: o banco D1 `brandsdev` (com o `database_id`),
o bucket R2 `brandsdev-uploads` e `R2_PUBLIC_URL = https://cdn.brandsdev.com.br`.
O Worker não usa KV; um namespace criado antes pode ser apagado.

## 1. Login no Wrangler (uma vez por computador)

Na raiz do repositório:

```powershell
npx wrangler login
```

## 2. Publicar

```powershell
npm run deploy
```

Isso compila o Angular, cria as tabelas no D1 de produção com os 10 projetos e
as 5 categorias (confirme com `y` quando perguntar das migrations) e publica o
Worker. No fim ele mostra o endereço: `https://brandsdev.<sua-conta>.workers.dev`.

Rode o mesmo comando a cada mudança. As migrations já aplicadas não rodam de novo.

`wrangler d1 execute` não depende do Worker estar no ar:

```powershell
npx wrangler d1 execute brandsdev --remote --command "SELECT slug, titulo FROM projects"
```

## 3. Secrets (depois do primeiro deploy)

Cada comando pergunta o valor; nada vai para o código:

```powershell
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put JWT_SECRET
npx wrangler secret put TURNSTILE_SITE_KEY
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put BIRTH_DATE
```

- `JWT_SECRET`: qualquer texto aleatório longo (ex.: uma senha gerada de 64 caracteres).
- Turnstile: Cloudflare Dashboard → Turnstile → Add widget, modo **Managed**, com os
  hostnames `brandsdev.<sua-conta>.workers.dev`, `brandsdev.com.br` e `www.brandsdev.com.br`.
- `BIRTH_DATE`: data de nascimento no formato `AAAA-MM-DD`. Só o servidor a conhece; o site recebe
  apenas a idade calculada (em `/api/config`), que muda sozinha a cada aniversário. Sem ela, a
  linha "Idade" some da home.
- `RESEND_API_KEY` é opcional: sem ela as mensagens ficam salvas no D1 e aparecem em
  `/admin/mensagens`, só não chega o e-mail de aviso.

### E-mail de aviso (Resend)

Sem domínio verificado, o Resend só envia **de** `onboarding@resend.dev` e só **para** o
e-mail da sua conta no Resend. É assim que o `wrangler.toml` vem configurado
(`CONTACT_FROM_EMAIL` e `CONTACT_TO_EMAIL`).

Para enviar como `contato@brandsdev.com.br` e para qualquer endereço:

1. Resend → Domains → Add Domain → `brandsdev.com.br`.
2. Ele mostra registros DNS (MX, TXT de SPF e DKIM). Como o domínio está na Cloudflare,
   use o botão de configurar automaticamente com a Cloudflare, ou crie os registros em
   Cloudflare Dashboard → DNS. Aguarde o status **Verified**.
3. No `wrangler.toml`, troque e publique (`npm run deploy`):

   ```toml
   CONTACT_FROM_EMAIL = "BrandsDev <contato@brandsdev.com.br>"
   CONTACT_TO_EMAIL = "o-endereço-que-deve-receber@exemplo.com"
   ```

Se o e-mail não chegar, `npx wrangler tail` mostra o motivo que o Resend devolveu
(linha "Falha ao enviar e-mail de contato").

Cada `secret put` vale na hora, sem novo deploy. Até as chaves do Turnstile estarem
configuradas, o formulário de contato recusa os envios e o painel não deixa entrar
sem `ADMIN_PASSWORD`.

## 4. Domínio final

Teste à vontade no endereço `workers.dev`. Para substituir o site PHP, descomente
em `wrangler.toml`:

```toml
routes = [
  { pattern = "brandsdev.com.br", custom_domain = true },
  { pattern = "www.brandsdev.com.br", custom_domain = true },
]
```

e rode `npm run deploy`. A Cloudflare aponta o DNS desses nomes para o Worker (se
houver registros A/CNAME antigos para eles, apague antes). A partir daí o site PHP
(repositório `BrandsDeveloper/BrandsDev`) para de receber tráfego, e o deploy por
rsync de lá pode ser desativado.

## Deploy automático a cada push (opcional)

Cloudflare Dashboard → Workers & Pages → `brandsdev` → Settings → Builds →
conectar o repositório do GitHub, com build command `npm run build` e deploy
command `npx wrangler deploy`. As migrations novas continuam sendo aplicadas com
`npx wrangler d1 migrations apply brandsdev --remote`.

## Mudanças no banco depois do primeiro deploy

Crie uma migration nova (não edite as antigas, que já foram aplicadas em produção):

```powershell
npx wrangler d1 migrations create brandsdev descricao-da-mudanca
```

Escreva o SQL no arquivo criado em `server/migrations/`. O `npm run dev:api` aplica
no banco local e o `npm run deploy` aplica em produção.

## Variáveis — resumo

| Nome                   | Onde                              | Secreta? |
|------------------------|-----------------------------------|----------|
| `ADMIN_USERNAME`       | `wrangler.toml` [vars]            | não      |
| `CONTACT_TO_EMAIL`     | `wrangler.toml` [vars]            | não      |
| `CONTACT_FROM_EMAIL`   | `wrangler.toml` [vars]            | não      |
| `R2_PUBLIC_URL`        | `wrangler.toml` [vars]            | não      |
| `ADMIN_PASSWORD`       | `wrangler secret put`             | sim      |
| `JWT_SECRET`           | `wrangler secret put`             | sim      |
| `TURNSTILE_SITE_KEY`   | `wrangler secret put`             | pública, mas guardada junto |
| `TURNSTILE_SECRET_KEY` | `wrangler secret put`             | sim      |
| `RESEND_API_KEY`       | `wrangler secret put`             | sim      |
| `BIRTH_DATE`           | `wrangler secret put`             | sim      |
| Banco `DB` (D1)        | `wrangler.toml` [[d1_databases]]  | —        |
| Bucket `UPLOADS` (R2)  | `wrangler.toml` [[r2_buckets]]    | —        |

No local, o `.dev.vars` substitui os secrets e deixa `R2_PUBLIC_URL` vazio.
