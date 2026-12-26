# BrandsDev — site (Angular + Cloudflare)

Nova versão do portfólio de Lucas Brandão (brandsdev.com.br), que substitui o
site PHP do repositório `BrandsDeveloper/BrandsDev`.

| Onde                  | O que é                                                        |
|-----------------------|----------------------------------------------------------------|
| `src/`, `public/`     | Site: Angular 19 + Tailwind v4                                  |
| `server/`             | API em `/api` (projetos, categorias, contato, admin, upload)    |
| `server/migrations/`  | Tabelas e dados iniciais do banco D1                            |
| `wrangler.toml`       | Configuração do Worker da Cloudflare                            |
| `docs/`               | Como rodar local e fazer deploy                                 |

Um único Cloudflare Worker publica tudo: o site compilado como arquivos
estáticos e a API em `/api`, no mesmo domínio. Projetos, categorias e
mensagens ficam no Cloudflare D1 e são gerenciados pelo painel `/admin`;
imagens novas vão para o Cloudflare R2, e o formulário de contato usa
Cloudflare Turnstile.

## Para começar

- Rodar localmente: [docs/SETUP.md](./docs/SETUP.md)
- Deploy em produção: [docs/DEPLOY.md](./docs/DEPLOY.md)
- Banco, bucket e secrets pelo terminal (SELECT, backup, importar dados, subir pastas, ferramentas externas): [docs/OPERACOES.md](./docs/OPERACOES.md)
