-- Categories drive the projects page filter; the slug is the CSS class Isotope filters on.
CREATE TABLE categories (
  slug    TEXT PRIMARY KEY,
  nome_pt TEXT NOT NULL,
  nome_en TEXT NOT NULL,
  ordem   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE projects (
  id                   TEXT PRIMARY KEY,
  slug                 TEXT NOT NULL UNIQUE,
  titulo               TEXT NOT NULL,
  categorias           TEXT NOT NULL DEFAULT '[]', -- JSON array of category slugs
  tipo_servico         TEXT NOT NULL DEFAULT '',
  tecnologia_principal TEXT NOT NULL DEFAULT '',
  ano                  TEXT NOT NULL DEFAULT '',
  descricao_curta      TEXT NOT NULL DEFAULT '',
  descricao            TEXT NOT NULL DEFAULT '',
  conteudo             TEXT NOT NULL DEFAULT '',  -- HTML shown below the description
  imagem_capa_url      TEXT NOT NULL DEFAULT '',
  imagem_thumbnail_url TEXT NOT NULL DEFAULT '',
  link_projeto         TEXT NOT NULL DEFAULT '',
  destaque             INTEGER NOT NULL DEFAULT 0,
  criado_em            TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Contact form submissions (replaces the old web_contato table).
CREATE TABLE contacts (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  nome           TEXT NOT NULL,
  email          TEXT NOT NULL,
  telefone       TEXT NOT NULL,
  motivo         TEXT NOT NULL,
  onde_encontrou TEXT NOT NULL,
  assunto        TEXT NOT NULL,
  mensagem       TEXT NOT NULL,
  lida           INTEGER NOT NULL DEFAULT 0,
  criado_em      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX contacts_criado_em ON contacts (criado_em DESC);
