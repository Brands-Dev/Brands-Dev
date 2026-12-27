# Rodando o projeto localmente

```
src/, public/        Site Angular 19 + Tailwind v4
server/              API (/api), roda no mesmo Cloudflare Worker que serve o site
server/migrations/   Tabelas e dados iniciais do banco D1
wrangler.toml        Configuração do Worker
```

O site atual em produção (brandsdev.com.br) ainda é o PHP do repositório
`BrandsDeveloper/BrandsDev`; ele continua no ar até a virada descrita em
[DEPLOY.md](./DEPLOY.md).

## Pré-requisitos

- Node.js 22.22+ (ou 24.15+/26+) — `node -v` para conferir
- npm 11+

## Instalar (uma vez)

Na raiz do repositório:

```powershell
npm install
Copy-Item .dev.vars.example .dev.vars
```

O `.dev.vars` é o ".env" local do Worker (fora do git). Ele já vem com a senha
de admin `change-me` e as chaves de teste do Turnstile (sempre aprovam).

## Rodar (dois terminais, ambos na raiz)

```powershell
npm run dev:api
```

```powershell
npm start
```

Abra `http://localhost:4200`. O `ng serve` repassa tudo que começa com `/api`
para o Worker local em `http://127.0.0.1:8787` (`proxy.conf.json`), então o site
chama a API no mesmo endereço, igual à produção.

O `npm run dev:api` aplica as migrations de `server/migrations/` num banco D1
local (em `.wrangler/`, fora do git) e inicia o Worker. Na primeira vez o banco já
nasce com as 5 categorias e os 10 projetos do site atual. Nenhuma conta é
necessária: D1 e R2 são simulados localmente. Para zerar o banco local, apague
`.wrangler/state` e rode de novo.

Para ver o site exatamente como vai para produção (o Worker servindo o build):
`npm run build` e abra `http://localhost:8787` com o `dev:api` rodando.

No Claude Code, os atalhos `frontend` e `worker` de `.claude/launch.json` fazem o mesmo.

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
- **Certificados**: nome do curso, instituição, mês de conclusão, carga horária, link de
  validação da plataforma e o arquivo (imagem vira miniatura na página, PDF abre em outra aba).
  Aparecem em `/certificados`, do mais recente para o mais antigo.
- **Mensagens**: o que chega pelo formulário de contato, das mais novas para as
  mais antigas, com responder por e-mail, marcar como lida e excluir.

## Banco de dados (D1)

O schema está em `server/migrations/0001_init.sql`:

- `projects`: um projeto por linha. `categorias` é uma lista JSON com os slugs das
  categorias; `conteudo` é o HTML da seção abaixo da descrição.
- `categories`: `slug` (classe do filtro, fixo), `nome_pt`, `nome_en`, `ordem`.
- `contacts`: as mensagens do formulário de contato, com `lida`.

Para olhar o banco local direto:

```powershell
npx wrangler d1 execute brandsdev --local --command "SELECT slug, titulo, ano FROM projects"
```

## Imagens e documentos

Imagens dos projetos e o `CV.pdf` ficam no bucket R2 `brandsdev-uploads`, servido em
`https://cdn.brandsdev.com.br/<caminho>` (ex.: `https://cdn.brandsdev.com.br/lion/lion.webp`).
Imagens fixas do layout (logo, fotos, fundos) ficam em `public/img/` e vão junto com o site.

Para colocar uma imagem no bucket:

- **Pelo painel** (o normal): no formulário do projeto, "Enviar imagem" ou "Inserir imagem"
  no conteúdo. O arquivo vai para o bucket e a URL já fica salva no projeto. Rodando
  local, o upload vai para um bucket simulado em `.wrangler/` e aparece em `/api/uploads/...`.
- **Pelo painel da Cloudflare**: R2 → `brandsdev-uploads` → Upload. A URL é o domínio do CDN
  mais o caminho do arquivo; cole no campo de imagem do projeto.
- **Pelo terminal** (vários arquivos, ou trocar o CV mantendo o mesmo endereço):

```powershell
npx wrangler r2 object put brandsdev-uploads/CV.pdf --file CV.pdf --content-type application/pdf --remote
```

## Dados de contato e redes sociais

E-mail, cidade e site mostrados nas páginas ficam em `src/app/core/site-info.ts`; as redes
sociais em `src/app/core/social-links.ts`. Mude ali e todas as páginas acompanham.

Como colocar tudo no ar: [DEPLOY.md](./DEPLOY.md).
