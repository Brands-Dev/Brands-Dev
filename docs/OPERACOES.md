# Operações pelo terminal (banco D1 e bucket R2)

Receitas para o dia a dia sem passar pelo painel. Rode tudo no PowerShell, **na raiz
do repositório** (onde está o `wrangler.toml`), com o Wrangler logado (`npx wrangler login`).

Regra de ouro dos comandos do banco:

- `--remote` = banco de **produção** (o site no ar).
- `--local` = banco local do `npm run dev:api` (fica em `.wrangler/`). Sem nenhum dos
  dois, o Wrangler usa o local.

Teste sempre com `--local` antes de rodar com `--remote`.

---

## Banco D1

### Rodar um SELECT

```powershell
npx wrangler d1 execute brandsdev --remote --command "SELECT slug, titulo, ano FROM projects ORDER BY ano DESC"
```

```powershell
npx wrangler d1 execute brandsdev --remote --command "SELECT nome, email, assunto, criado_em FROM contacts WHERE lida = 0"
```

Para usar o resultado em outro programa, acrescente `--json`.

Ver as tabelas e as colunas de uma tabela:

```powershell
npx wrangler d1 execute brandsdev --remote --command "SELECT name FROM sqlite_master WHERE type = 'table'"
```

```powershell
npx wrangler d1 execute brandsdev --remote --command "PRAGMA table_info(projects)"
```

O D1 é SQLite: a sintaxe é a do SQLite (ex.: `datetime('now')`, `LIMIT`, sem `AUTO_INCREMENT`).

### Alterar dados

```powershell
npx wrangler d1 execute brandsdev --remote --command "UPDATE projects SET destaque = 1 WHERE slug = 'lion'"
```

Vários comandos de uma vez: escreva num arquivo `.sql` e rode com `--file`:

```powershell
npx wrangler d1 execute brandsdev --remote --file .\scripts\ajustes.sql
```

### Backup (sempre antes de mexer pesado)

Banco inteiro (estrutura + dados) num arquivo:

```powershell
npx wrangler d1 export brandsdev --remote --output .\backup-brandsdev.sql
```

Só os dados de uma tabela:

```powershell
npx wrangler d1 export brandsdev --remote --table projects --no-schema --output .\projects.sql
```

Não commite os backups: eles têm as mensagens de contato, com e-mail e telefone das pessoas.
Arquivos `.sql` na raiz do repositório já são ignorados pelo git.

### Desfazer: voltar o banco no tempo

O D1 guarda o histórico dos últimos 7 dias (plano grátis). Para voltar a um horário:

```powershell
npx wrangler d1 time-travel restore brandsdev --timestamp 2026-12-26T21:00:00Z
```

O horário é em UTC (Brasília + 3h). Isso substitui o banco inteiro pelo estado daquele
momento, inclusive mensagens que chegaram depois.

### Copiar produção para o local (testar com dados reais)

Exporte só as três tabelas do site (o export completo traz também tabelas internas do D1,
que dão conflito ao importar):

```powershell
npx wrangler d1 export brandsdev --remote --no-schema --table projects --table categories --table contacts --output .\prod-dados.sql
```

Esvazie o banco local e importe:

```powershell
npx wrangler d1 execute brandsdev --local --command "DELETE FROM projects; DELETE FROM categories; DELETE FROM contacts"
npx wrangler d1 execute brandsdev --local --file .\prod-dados.sql
```

Para voltar o banco local ao estado inicial (10 projetos de exemplo), apague a pasta
`.wrangler\state\v3\d1` e rode `npm run dev:api` de novo.

### Mudar a estrutura (nova coluna, nova tabela)

Não altere tabelas com `ALTER TABLE` direto em produção: crie uma migration, assim local e
produção ficam iguais:

```powershell
npx wrangler d1 migrations create brandsdev adiciona-coluna-x
```

Escreva o SQL no arquivo criado em `server/migrations/`. O `npm run dev:api` aplica no local,
o `npm run deploy` aplica em produção. Para ver o que já foi aplicado:

```powershell
npx wrangler d1 migrations list brandsdev --remote
```

### Migrar dados de outro banco (ex.: o MySQL do site PHP)

1. **Exporte do banco antigo** só os dados, como `INSERT`. No phpMyAdmin: Exportar →
   Personalizado → formato SQL → desmarque "estrutura", deixe só "dados", e marque
   "inserções completas" (assim cada `INSERT` traz o nome das colunas).
2. **Adapte ao formato do D1.** As tabelas daqui não têm as mesmas colunas que as do
   site antigo, então o jeito mais seguro é escrever os `INSERT` no formato abaixo (dá
   para gerar com uma planilha ou pedindo para o Claude converter o arquivo exportado):

   ```sql
   INSERT INTO categories (slug, nome_pt, nome_en, ordem)
   VALUES ('react', 'React', 'React', 6);

   INSERT INTO projects (id, slug, titulo, categorias, tipo_servico, tecnologia_principal, ano,
     descricao_curta, descricao, conteudo, imagem_capa_url, imagem_thumbnail_url, link_projeto, destaque)
   VALUES ('11', 'meu-projeto', 'Meu Projeto', '["angular","bootstrap"]', 'Front-End', 'angular', '2026',
     'Resumo curto', 'Descrição', '<h2>Sobre</h2><p>…</p>',
     'https://cdn.brandsdev.com.br/meu-projeto/capa.webp',
     'https://cdn.brandsdev.com.br/meu-projeto/capa.webp',
     'https://exemplo.com', 0);

   INSERT INTO contacts (nome, email, telefone, motivo, onde_encontrou, assunto, mensagem, lida, criado_em)
   VALUES ('Fulano', 'fulano@exemplo.com', '(11) 4002-8922', 'motivo-orcamento', 'encontrou-google',
     'Assunto', 'Mensagem', 1, '2024-05-10 14:30:00');
   ```

   Cuidados:
   - `categorias` é uma lista JSON com os **slugs** das categorias, e cada slug precisa
     existir na tabela `categories` (crie as categorias primeiro).
   - `id` e `slug` dos projetos não podem repetir os que já existem.
   - Apóstrofo dentro de texto vira dois apóstrofos: `'Lucas''s'`.
   - `motivo` e `onde_encontrou` usam as chaves do formulário (`motivo-orcamento`,
     `encontrou-google`…), para o painel mostrar o texto traduzido.
   - Datas no formato `AAAA-MM-DD HH:MM:SS`.
   - Remova do arquivo exportado coisas do MySQL que o SQLite não entende
     (`SET ...`, `LOCK TABLES`, `ENGINE=...`, crases `` ` `` em volta dos nomes).
3. **Faça backup e teste no local:**

   ```powershell
   npx wrangler d1 export brandsdev --remote --output .\backup-antes-da-importacao.sql
   npx wrangler d1 execute brandsdev --local --file .\importacao.sql
   ```

   Abra o site local e confira.
4. **Rode em produção:**

   ```powershell
   npx wrangler d1 execute brandsdev --remote --file .\importacao.sql
   ```

---

## Abrir o banco em ferramentas externas

O D1 não aceita conexão direta (host, porta, usuário e senha) como um MySQL, então
DBeaver, HeidiSQL e afins não conectam no banco de produção do jeito tradicional.

### Produção

**Painel da Cloudflare** (nada para instalar): Workers & Pages → D1 → `brandsdev`. Dá para
navegar pelas tabelas, editar linhas e rodar SQL no console.

**Outerbase Studio** (interface gráfica, grátis, no navegador em studio.outerbase.com ou
como app): crie uma conexão do tipo Cloudflare D1 com:

| Campo        | Onde encontrar                                                              |
|--------------|-----------------------------------------------------------------------------|
| Account ID   | na URL do painel: `dash.cloudflare.com/<ACCOUNT_ID>/...`, ou na página inicial da conta |
| Database ID  | `database_id` no `wrangler.toml` (`fb6be5b5-ce16-4c71-a740-ba19ca396642`)  |
| API Token    | criado como explicado abaixo                                                |

A mesma combinação (Account ID, Database ID e token) serve para o Drizzle Studio
(driver `d1-http`) ou para scripts que chamem a API HTTP do D1.

**Criar o API Token:** Cloudflare Dashboard → My Profile → API Tokens → Create Token →
Create Custom Token. Em Permissions, adicione só **Account → D1 → Read** (só consultar) ou
**Edit** (para alterar dados). Em Account Resources, escolha a sua conta. Se quiser,
defina uma data de validade.

Cuidados com o token:

- Quem tiver o token acessa o banco (com Edit, pode apagar dados). Guarde num gerenciador
  de senhas, nunca no repositório nem no `wrangler.toml`.
- Prefira **Read** para só olhar; crie um token Edit só quando precisar alterar.
- Se vazar ou não for mais usar: My Profile → API Tokens → Roll (gera outro) ou Delete.

### Local (o banco do `npm run dev:api`)

É um arquivo SQLite comum, abre em qualquer ferramenta de SQLite (DB Browser for SQLite,
DBeaver com conexão SQLite, extensão de SQLite no VS Code):

```
.wrangler\state\v3\d1\miniflare-D1DatabaseObject\<hash>.sqlite
```

Ignore o `metadata.sqlite`; se houver mais de um arquivo com hash, o certo é o modificado
mais recentemente. Feche a ferramenta antes de rodar o `dev:api`, para não travar o arquivo.

---

## Bucket R2 (imagens e arquivos)

Tudo que está no bucket `brandsdev-uploads` aparece em
`https://cdn.brandsdev.com.br/<caminho>`. O caminho é o que você escolher no envio
(pastas são só parte do nome: `lion/lion.webp`).

### Enviar um arquivo

```powershell
npx wrangler r2 object put brandsdev-uploads/lion/capa.webp --file .\capa.webp --content-type image/webp --remote
```

Enviar com o mesmo caminho substitui o arquivo (útil para trocar o CV sem mudar o link):

```powershell
npx wrangler r2 object put brandsdev-uploads/CV.pdf --file .\CV.pdf --content-type application/pdf --remote
```

O CDN pode levar alguns minutos para mostrar a versão nova de um arquivo substituído.

**Não abra o endereço de um arquivo antes de enviá-lo.** A regra de cache do domínio guarda também
as respostas "não encontrado" (404) por até 24 horas: se você abrir `cdn.brandsdev.com.br/x.webp` antes
de subir o `x.webp`, ele continua dando 404 mesmo depois do envio. Se acontecer, use outro nome de
arquivo ou limpe o cache em Cloudflare Dashboard → Caching → Configuration → Purge Cache (Custom Purge,
com o endereço do arquivo).

### Enviar uma pasta inteira (com subpastas)

Troque `C:\caminho\da\pasta` pela pasta no seu PC e `meu-projeto` pelo prefixo que quiser
no bucket (ou deixe `$prefixo = ''` para mandar na raiz):

```powershell
$pasta = 'C:\caminho\da\pasta'
$prefixo = 'meu-projeto/'
$tipos = @{ '.webp'='image/webp'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.gif'='image/gif'; '.svg'='image/svg+xml'; '.pdf'='application/pdf' }
Get-ChildItem $pasta -Recurse -File | ForEach-Object {
  $chave = $prefixo + $_.FullName.Substring((Resolve-Path $pasta).Path.Length + 1).Replace('\', '/')
  $tipo = $tipos[$_.Extension.ToLower()]; if (-not $tipo) { $tipo = 'application/octet-stream' }
  npx wrangler r2 object put "brandsdev-uploads/$chave" --file $_.FullName --content-type $tipo --remote
  Write-Host "https://cdn.brandsdev.com.br/$chave"
}
```

Ele imprime a URL de cada arquivo, pronta para colar no projeto.

### Baixar e apagar

```powershell
npx wrangler r2 object get brandsdev-uploads/lion/lion.webp --file .\lion.webp --remote
```

```powershell
npx wrangler r2 object delete brandsdev-uploads/lion/capa-antiga.webp --remote
```

Apagar não tem lixeira. Antes, confira no banco se algum projeto ainda usa a imagem:

```powershell
npx wrangler d1 execute brandsdev --remote --command "SELECT slug FROM projects WHERE imagem_capa_url LIKE '%capa-antiga.webp%' OR imagem_thumbnail_url LIKE '%capa-antiga.webp%' OR conteudo LIKE '%capa-antiga.webp%'"
```

### Ver o que tem no bucket

O Wrangler não lista arquivos. Use o painel: Cloudflare Dashboard → R2 →
`brandsdev-uploads` (dá para navegar pelas pastas, enviar e apagar por lá também).

### Trocar o endereço das imagens no banco em massa

Se mudar imagens de lugar, um `REPLACE` atualiza todos os projetos de uma vez (faça backup antes):

```powershell
npx wrangler d1 execute brandsdev --remote --command "UPDATE projects SET imagem_capa_url = REPLACE(imagem_capa_url, '/pasta-antiga/', '/pasta-nova/'), imagem_thumbnail_url = REPLACE(imagem_thumbnail_url, '/pasta-antiga/', '/pasta-nova/'), conteudo = REPLACE(conteudo, '/pasta-antiga/', '/pasta-nova/')"
```

---

## Secrets do Worker

```powershell
npx wrangler secret list
npx wrangler secret put NOME_DO_SECRET
npx wrangler secret delete NOME_DO_SECRET
```

Valor de secret nunca vai no `wrangler.toml` nem em arquivo commitado: no `[vars]` ele fica
visível em texto no painel e no git.

## Logs do site no ar

Ver em tempo real as requisições e erros da API (Ctrl+C para sair):

```powershell
npx wrangler tail
```
