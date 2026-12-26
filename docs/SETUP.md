# Rodando o projeto localmente

```
src/, public/        Site Angular 19 + Tailwind v4
server/              API (/api), roda no mesmo Cloudflare Worker que serve o site
server/migrations/   Tabelas e dados iniciais do banco D1
uploads/             Imagens dos projetos e CV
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

As imagens dos projetos atuais e o `CV.pdf` ficam na pasta `uploads/` da raiz do
repositório (copiada do site PHP, mesmos caminhos). O build copia essa pasta para o site
(`assets` em `angular.json`), servida em `/uploads/...`. As imagens novas, enviadas
pelo painel, vão para o R2.

Como colocar tudo no ar: [DEPLOY.md](./DEPLOY.md).
