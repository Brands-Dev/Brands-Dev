# Rodando o projeto localmente

Este repositório está em transição: o site em produção (brandsdev.com.br) ainda é o
PHP na raiz do repositório, enquanto a nova stack está sendo construída em paralelo em:

```
frontend/   Angular 19 + Tailwind v4 (site novo, SPA)
worker/     Cloudflare Worker (API: projetos, contato, admin, upload)
docs/       Esta documentação
```

Nada no PHP da raiz foi alterado — ele continua rodando normalmente até a virada
("cutover") descrita em [DEPLOY.md](./DEPLOY.md).

## Pré-requisitos

- Node.js 22.22+ (ou 24.15+/26+) — `node -v` para conferir
- npm 11+

## 1. Frontend (Angular)

```powershell
cd frontend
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

Sobe em `http://127.0.0.1:8787`. **Sem nenhuma credencial configurada** o Worker já
funciona: ele usa uma lista de projetos de exemplo em memória
(`worker/src/seed.ts`) no lugar do Google Sheets, e o Turnstile já vem com a
chave de teste do Cloudflare (sempre aprova, nunca bloqueia em dev).

Edite `worker/.dev.vars` (nunca commitado) se quiser testar com Google Sheets,
e-mail (Resend) ou outra senha de admin — veja o que cada variável faz em
`.dev.vars.example`.

## 3. Rodando os dois juntos

Se preferir, use os atalhos já configurados em `.claude/launch.json` (Claude
Code/pane de preview reconhece os nomes `frontend` e `worker`). Manualmente, é
só abrir dois terminais, um em cada pasta, e rodar os comandos acima.

## Login admin em dev

- Usuário: `admin` (ou o que estiver em `ADMIN_USERNAME` no `wrangler.toml`)
- Senha: o que você colocar em `ADMIN_PASSWORD` no `.dev.vars`

No painel (`/admin`) dá para cadastrar, editar e excluir projetos:

- **Imagem do projeto**: o upload vai para o R2 (localmente, o Wrangler simula o
  bucket em `worker/.wrangler/`) e a URL é salva no projeto.
- **Conteúdo (HTML)**: o botão "Inserir imagem" faz upload e já coloca a tag
  `<img>` no texto; a pré-visualização ao lado usa o mesmo estilo da página pública.
- **Atualizar cache**: use depois de editar direto na planilha, para o site
  mostrar a mudança na hora (senão ela aparece em até 5 minutos).

Sem Google Sheets configurado, o que você cadastra em dev fica só na memória do
Worker e some quando ele reinicia. Com a planilha configurada, tudo vai para ela,
e linhas digitadas direto no Google também aparecem no site e no painel (sem
`id`, o `slug` é usado como identificador).

## Estrutura de dados (Google Sheets)

Quando `GOOGLE_SHEET_ID` (e as credenciais da service account) estiverem
configurados, o Worker lê/escreve direto na planilha. Duas abas são esperadas:

**Aba `Projetos`** (cabeçalho na linha 1, dados a partir da linha 2):

| A  | B    | C      | D          | E            | F                     | G   | H               | I         | J               | K                   | L           | M        | N        |
|----|------|--------|------------|--------------|-----------------------|-----|-----------------|-----------|-----------------|---------------------|-------------|----------|----------|
| id | slug | titulo | categorias | tipo_servico | tecnologia_principal  | ano | descricao_curta | descricao | imagem_capa_url | imagem_thumbnail_url| link_projeto| destaque | conteudo |

- `categorias`: valores separados por vírgula (ex.: `wordpress,bootstrap`) — são as classes que o filtro da página de projetos usa (`wordpress`, `php`, `bootstrap`, `html-css`, `angular`)
- `tecnologia_principal`: use hífen no lugar de espaço (ex.: `html5-css3`)
- `destaque`: `TRUE` ou `FALSE`
- `imagem_capa_url` / `imagem_thumbnail_url`: URL pública (R2) da imagem
- `conteudo`: HTML da seção abaixo da descrição na página do projeto (títulos, listas, a imagem "full page"…), igual ao campo `content` do banco antigo

## Imagens e documentos

Hoje as imagens e o `CV.pdf` ficam na pasta `uploads/` da raiz do repositório
(a mesma do site PHP). O Angular serve essa pasta em `/uploads/...` sem
duplicar arquivos (`assets` em `frontend/angular.json`), então os caminhos são
os mesmos do site atual. Quando os projetos passarem a ser cadastrados pelo
admin, as imagens novas vão para o R2 e a planilha guarda a URL do R2.

**Aba `Contatos`** (só leitura/registro, preenchida automaticamente pelo
formulário de contato): `timestamp, nome, email, telefone, motivo, onde_encontrou, assunto, mensagem`.

Mais detalhes de como criar essa planilha e ligar tudo em produção estão em
[DEPLOY.md](./DEPLOY.md).
