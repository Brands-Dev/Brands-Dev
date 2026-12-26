# Rodando o projeto localmente

```
src/        Angular 19 + Tailwind v4 (site, SPA), na raiz do repositório
worker/     Cloudflare Worker (API: projetos, contato, admin, upload)
uploads/    Imagens dos projetos e CV
docs/       Esta documentação
```

O site atual em produção (brandsdev.com.br) ainda é o PHP do repositório
`BrandsDeveloper/BrandsDev`; ele continua no ar até a virada descrita em
[DEPLOY.md](./DEPLOY.md).

## Pré-requisitos

- Node.js 22.22+ (ou 24.15+/26+) — `node -v` para conferir
- npm 11+

## 1. Site (Angular)

Na raiz do repositório:

```powershell
npm install
npm start
```

Abre em `http://localhost:4200`. Por padrão ele chama a API em
`http://127.0.0.1:8787` (veja `src/environments/environment.development.ts`).

## 2. Worker (API)

```powershell
cd worker
npm install
Copy-Item .dev.vars.example .dev.vars
npm run dev
```

Sobe em `http://127.0.0.1:8787`. O `npm run dev` primeiro aplica as migrations de
`worker/migrations/` num banco D1 local (fica em `worker/.wrangler/`, fora do git)
e depois inicia o Worker. Na primeira vez o banco já nasce com as 5 categorias e
os 10 projetos do site atual. Nenhuma conta ou credencial é necessária: o D1 e o
R2 são simulados localmente, e o Turnstile já vem com a chave de teste da
Cloudflare (sempre aprova).

Edite `worker/.dev.vars` (nunca commitado) para trocar a senha do admin ou testar
o e-mail (Resend) — veja o que cada variável faz em `.dev.vars.example`.

Para começar o banco local do zero, apague a pasta `worker/.wrangler/state` e
rode `npm run dev` de novo.

## 3. Rodando os dois juntos

Abra dois terminais, um na raiz e outro em `worker`, e rode os comandos acima. No Claude Code, os atalhos `frontend` e `worker` de `.claude/launch.json`
fazem o mesmo.

## Login admin em dev

- Usuário: `admin` (ou o que estiver em `ADMIN_USERNAME` no `wrangler.toml`)
- Senha: o que estiver em `ADMIN_PASSWORD` no `.dev.vars`

O painel (`/admin`) tem três abas:

- **Projetos**: cadastrar, editar e excluir. O upload da imagem vai para o R2 e
  a URL é salva no projeto. No campo de conteúdo (HTML), o botão "Inserir imagem"
  faz upload e já coloca a tag `<img>` no texto, com pré-visualização ao lado no
  mesmo estilo da página pública.
- **Categorias**: criar, renomear (português e inglês), mudar a ordem e excluir.
  São os botões do filtro da página de projetos (só aparecem as que têm projeto).
  Uma categoria em uso não pode ser excluída.
- **Mensagens**: o que chega pelo formulário de contato, das mais novas para as
  mais antigas, com responder por e-mail, marcar como lida e excluir.

## Banco de dados (D1)

O schema está em `worker/migrations/0001_init.sql`:

- `projects`: um projeto por linha. `categorias` é uma lista JSON com os slugs das
  categorias; `conteudo` é o HTML da seção abaixo da descrição.
- `categories`: `slug` (classe do filtro, fixo), `nome_pt`, `nome_en`, `ordem`.
- `contacts`: as mensagens do formulário de contato, com `lida`.

Para olhar o banco local direto:

```powershell
npx wrangler d1 execute brandsdev --local --command "SELECT slug, titulo, ano FROM projects"
```

## Imagens e documentos

As imagens dos projetos atuais e o `CV.pdf` ficam na pasta `uploads/` da raiz do
repositório (copiada do site PHP, mesmos caminhos). O Angular serve essa pasta em
`/uploads/...` (`assets` em `angular.json`). As imagens novas, enviadas
pelo painel, vão para o R2.

Como colocar tudo no ar: [DEPLOY.md](./DEPLOY.md).
