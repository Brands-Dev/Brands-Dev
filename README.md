# BrandsDev

Portfólio pessoal de Lucas Brandão (brandsdev.com.br).

## Status da migração

O site em produção hoje é o PHP na raiz deste repositório (MySQL + sessão
PHP). Uma nova stack está sendo construída ao lado, sem interromper o site
atual:

| Pasta        | O que é                                                      |
|--------------|---------------------------------------------------------------|
| `frontend/`  | Site novo: Angular 19 + Tailwind v4                           |
| `worker/`    | API nova: Cloudflare Worker (projetos, contato, admin, upload) |
| `docs/`      | Como rodar local e fazer deploy                               |
| *(raiz)*     | Site atual em produção: PHP + MySQL                           |

Dados de projetos passam a viver no Google Sheets (editável pelo site e
direto na planilha), imagens/documentos no Cloudflare R2, e o formulário de
contato ganha Cloudflare Turnstile no lugar do reCAPTCHA.

## Para começar

- Rodar localmente: [docs/SETUP.md](./docs/SETUP.md)
- Deploy em produção: [docs/DEPLOY.md](./docs/DEPLOY.md)
