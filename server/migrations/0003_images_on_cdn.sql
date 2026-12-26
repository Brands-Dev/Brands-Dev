-- Project images moved from the site's /uploads folder to the R2 bucket behind
-- cdn.brandsdev.com.br (same paths). Only values that start with /uploads/ change,
-- so images uploaded through the panel (/api/uploads/... or the CDN) stay as they are.
UPDATE projects SET
  imagem_capa_url = CASE WHEN imagem_capa_url LIKE '/uploads/%'
    THEN 'https://cdn.brandsdev.com.br/' || substr(imagem_capa_url, 10) ELSE imagem_capa_url END,
  imagem_thumbnail_url = CASE WHEN imagem_thumbnail_url LIKE '/uploads/%'
    THEN 'https://cdn.brandsdev.com.br/' || substr(imagem_thumbnail_url, 10) ELSE imagem_thumbnail_url END,
  conteudo = REPLACE(conteudo, 'src="/uploads/', 'src="https://cdn.brandsdev.com.br/');
