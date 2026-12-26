# BrandsDev — site (Angular + Cloudflare)

Nova versão do portfólio de Lucas Brandão (brandsdev.com.br), que substitui o
site PHP do repositório `BrandsDeveloper/BrandsDev`.

| Pasta       | O que é                                                        |
|-------------|-----------------------------------------------------------------|
| raiz (`src/`, `public/`, `angular.json`) | Site: Angular 19 + Tailwind v4 (Cloudflare Pages) |
| `worker/`   | API: Cloudflare Worker (projetos, contato, admin, upload no R2) |
| `uploads/`  | Imagens dos projetos e CV, servidas em `/uploads/...`           |
| `docs/`     | Como rodar local e fazer deploy                                 |

Projetos, categorias e mensagens de contato ficam no Cloudflare D1 e são
gerenciados pelo painel `/admin`; imagens novas vão para o Cloudflare R2, e o
formulário de contato usa Cloudflare Turnstile. Tudo roda na Cloudflare.

## Para começar

- Rodar localmente: [docs/SETUP.md](./docs/SETUP.md)
- Deploy em produção: [docs/DEPLOY.md](./docs/DEPLOY.md)
