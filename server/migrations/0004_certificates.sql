-- Certificates shown on /certificados and managed in the admin panel.
CREATE TABLE certificates (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo         TEXT NOT NULL,
  instituicao    TEXT NOT NULL,
  data           TEXT NOT NULL DEFAULT '',  -- YYYY-MM (or YYYY)
  carga_horaria  TEXT NOT NULL DEFAULT '',  -- free text, e.g. "40h"
  link_validacao TEXT NOT NULL DEFAULT '',  -- public verification page from the course platform
  arquivo_url    TEXT NOT NULL DEFAULT '',  -- certificate image or PDF (R2)
  criado_em      TEXT NOT NULL DEFAULT (datetime('now'))
);
