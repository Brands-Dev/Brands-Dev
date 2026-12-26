# Deploy em produção (Cloudflare)

> Status: Fase 1 (scaffold). Este guia cobre como colocar o que já existe no
> ar. Cadastro de projetos pela tela, mais ajustes finos de SEO e a virada
> definitiva do domínio chegam nas próximas fases — mas tudo abaixo já é
> suficiente para publicar o site novo num subdomínio de teste e validar.

## Visão geral da arquitetura

```
Angular (estático) ──► Cloudflare Pages      (grátis)
Worker (API)       ──► Cloudflare Workers    (grátis até 100k req/dia)
Dados de projetos  ──► Google Sheets         (grátis)
Cache de leitura   ──► Cloudflare KV         (grátis até 100k leituras/dia)
Imagens/documentos ──► Cloudflare R2         (grátis até 10GB, sem taxa de saída)
Captcha do contato ──► Cloudflare Turnstile  (grátis, ilimitado)
E-mail de contato  ──► Resend                (grátis até 3k e-mails/mês)
```

Tudo isso roda nos planos gratuitos para o volume de tráfego de um portfólio
pessoal — não há custo esperado.

## 0. Pré-requisito: domínio no Cloudflare

Se `brandsdev.com.br` ainda não estiver com os name servers apontando para a
Cloudflare, isso precisa ser feito primeiro (Cloudflare Dashboard → Add a
site). Pode ser feito com calma: nada aqui depende do domínio final ainda —
dá pra testar tudo num subdomínio `*.workers.dev` / `*.pages.dev` antes.

## 1. Instalar e autenticar o Wrangler

```powershell
cd worker
npx wrangler login
```

## 2. Criar o KV namespace (cache de leitura dos projetos)

```powershell
npx wrangler kv namespace create PROJECTS_CACHE
```

Copia o `id` que ele imprime para dentro de `worker/wrangler.toml`, no lugar
de `REPLACE_WITH_KV_NAMESPACE_ID`.

## 3. Criar o bucket R2 (imagens e documentos)

```powershell
npx wrangler r2 bucket create brandsdev-uploads
```

Para servir as imagens sem gastar invocação do Worker (e com cache de CDN):
Cloudflare Dashboard → R2 → `brandsdev-uploads` → Settings → **Connect
Domain** (ex.: `cdn.brandsdev.com.br`, grátis, sem taxa de saída). Depois:

```powershell
npx wrangler secret put R2_PUBLIC_URL
# cole: https://cdn.brandsdev.com.br
```

Se você preferir não configurar isso agora, deixe `R2_PUBLIC_URL` vazio: o
próprio Worker serve as imagens em `/uploads/<key>` (funciona, só consome uma
invocação do Worker por imagem).

## 4. Google Sheets como "banco de dados" dos projetos

1. Crie um projeto em [console.cloud.google.com](https://console.cloud.google.com).
2. Ative a **Google Sheets API** (APIs & Services → Enable APIs).
3. Crie uma **Service Account** (IAM & Admin → Service Accounts → Create).
4. Nessa service account, crie uma chave **JSON** e baixe o arquivo.
5. Crie uma planilha no Google Sheets com duas abas, `Projetos` e `Contatos`
   (colunas exatas em [SETUP.md](./SETUP.md)).
6. Compartilhe a planilha (botão "Compartilhar") com o e-mail da service
   account (campo `client_email` do JSON), como **Editor**.
7. Pegue o ID da planilha na URL: `docs.google.com/spreadsheets/d/<ESTE_ID>/edit`.

Configure no Worker:

```powershell
# worker/wrangler.toml → vars.GOOGLE_SHEET_ID = "<ID da planilha>"

npx wrangler secret put GOOGLE_SERVICE_ACCOUNT_EMAIL
# cole o "client_email" do JSON

npx wrangler secret put GOOGLE_PRIVATE_KEY
# cole o "private_key" do JSON (com as quebras de linha \n mesmo, como veio no arquivo)
```

Sem isso configurado, o Worker continua funcionando normalmente usando a lista
de exemplo em `worker/src/seed.ts` — então não precisa bloquear o deploy por
causa disso.

## 5. Cloudflare Turnstile (captcha do formulário de contato)

Cloudflare Dashboard → Turnstile → Add widget → hostnames: `brandsdev.com.br`,
`www.brandsdev.com.br` (e o `*.pages.dev`, se for testar lá) → modo **Managed** →
copia a **Site Key** e a **Secret Key**.

As duas ficam como secret do Worker — nada vai no código nem no build do Angular:

```powershell
cd worker
npx wrangler secret put TURNSTILE_SITE_KEY
npx wrangler secret put TURNSTILE_SECRET_KEY
```

O formulário busca a Site Key em `GET /api/config` do Worker e a Secret Key só é
usada no Worker, para validar o token em `POST /api/contato`. A Site Key é pública
por natureza (aparece no HTML da página); a Secret Key nunca sai do Worker.

**No local**, as duas vêm do `worker/.dev.vars` (o ".env" do Worker, fora do git),
que já vem com as chaves de teste oficiais da Cloudflare — o widget sempre aprova.
Para testar com as chaves reais no seu PC, é só trocar os valores lá.

Não declare essas chaves em `[vars]` no `wrangler.toml`: uma var e uma secret com o
mesmo nome conflitam no deploy.

## 6. Admin e tokens

```powershell
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put JWT_SECRET
# JWT_SECRET: qualquer string aleatória longa, ex. saída de `openssl rand -hex 32`
```

## 7. E-mail de notificação (opcional, Resend)

Crie conta em [resend.com](https://resend.com), verifique o domínio
`brandsdev.com.br` (registros DNS, feito direto pela Cloudflare) e gere uma
API key.

```powershell
npx wrangler secret put RESEND_API_KEY
```

Sem isso, o contato continua sendo salvo no Google Sheets normalmente — só não
dispara o e-mail de aviso.

## 8. Ajustar os `vars` de produção

Em `worker/wrangler.toml`, antes de publicar:

```toml
[vars]
ALLOWED_ORIGINS = "https://brandsdev.com.br,https://www.brandsdev.com.br"
ADMIN_USERNAME = "admin"
GOOGLE_SHEET_ID = "..."
CONTACT_TO_EMAIL = "contato@brandsdev.com"
R2_PUBLIC_URL = "https://cdn.brandsdev.com.br"
```

## 9. Deploy do Worker

```powershell
cd worker
npx wrangler deploy
```

Ele imprime a URL (`https://brandsdev-api.<sua-conta>.workers.dev`). Para usar
um domínio bonito, Cloudflare Dashboard → Workers → Routes → adicionar
`api.brandsdev.com.br/*`.

Atualize `frontend/src/environments/environment.ts` → `apiBaseUrl` com essa
URL final, e commit.

## 10. Deploy do Frontend (Cloudflare Pages)

Cloudflare Dashboard → Workers & Pages → Create → Pages → **Connect to Git**,
selecionando este repositório. Configuração do build:

| Campo              | Valor                  |
|--------------------|------------------------|
| Root directory     | `frontend`             |
| Build command      | `npm run build`        |
| Build output dir   | `dist/frontend/browser`|

A cada push no `main`, a Cloudflare builda e publica sozinha — não precisa de
GitHub Action própria para isso.

## 11. Domínio final

Enquanto testa, use o subdomínio `*.pages.dev` que a Cloudflare gera. Quando
estiver pronto para substituir o PHP:

1. Workers & Pages → seu projeto Pages → Custom domains → adicionar
   `brandsdev.com.br` e `www.brandsdev.com.br`.
2. Isso muda o DNS para apontar pro Pages — a partir daí o site PHP (repositório
   `BrandsDeveloper/BrandsDev`) para de receber tráfego, e o deploy por rsync de lá
   (`.github/workflows/main.yml`) pode ser desativado.

## Variáveis de ambiente — resumo

| Nome                           | Onde                        | Secreta? |
|---------------------------------|-----------------------------|----------|
| `ALLOWED_ORIGINS`               | `wrangler.toml` [vars]      | não      |
| `ADMIN_USERNAME`                | `wrangler.toml` [vars]      | não      |
| `GOOGLE_SHEET_ID`                | `wrangler.toml` [vars]      | não      |
| `CONTACT_TO_EMAIL`               | `wrangler.toml` [vars]      | não      |
| `R2_PUBLIC_URL`                  | `wrangler.toml` [vars]      | não      |
| `ADMIN_PASSWORD`                 | `wrangler secret put`       | sim      |
| `JWT_SECRET`                     | `wrangler secret put`       | sim      |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL`   | `wrangler secret put`       | sim      |
| `GOOGLE_PRIVATE_KEY`             | `wrangler secret put`       | sim      |
| `TURNSTILE_SITE_KEY`             | `wrangler secret put`       | pública, mas guardada junto |
| `TURNSTILE_SECRET_KEY`           | `wrangler secret put`       | sim      |
| `RESEND_API_KEY`                 | `wrangler secret put`       | sim      |
