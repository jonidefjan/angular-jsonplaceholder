# Angular JSONPlaceholder

[![CI](https://github.com/jonidefjan/angular-jsonplaceholder/actions/workflows/ci.yml/badge.svg)](https://github.com/jonidefjan/angular-jsonplaceholder/actions/workflows/ci.yml)
![Angular](https://img.shields.io/badge/Angular_20-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Gerenciador de posts e comentários que consome a API pública [JSONPlaceholder](https://jsonplaceholder.typicode.com).

## Destaques

- **Atualização otimista:** criar, editar e excluir mudam a tela na hora. Se a API falhar, a mudança é desfeita.
- **Desfazer exclusão:** o post some na hora e um toast oferece "Desfazer". A exclusão só vai para a API depois de 5 segundos.
- **Cache em memória** de posts e comentários, sem requisições repetidas.
- **Acessibilidade:** modais com foco gerenciado e toasts com texto para leitores de tela.
- Paginação no cliente, com escolha de itens por página.
- SSR com prerender da listagem; o detalhe do post é renderizado no navegador.

## Stack

Angular 20 (standalone, zoneless) · RxJS · Tailwind CSS · Angular SSR · Jasmine e Karma

## Como rodar

Pré-requisito: Node.js 20 ou mais recente.

```bash
npm install
npm run dev     # http://localhost:4200
```

| Script | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm test` | Testes unitários (Karma) |
| `npm run build` | Build de produção com SSR |

Para rodar os testes uma vez, sem abrir o navegador:

```bash
npx ng test --watch=false --browsers=ChromeHeadless
```

## Testes

Os testes cobrem as regras do `PostsService` e do `ToastService`, com a API simulada pelo `HttpTestingController`:

- cache de posts e comentários;
- inserção, edição e exclusão otimistas, e o rollback quando a API falha;
- exclusão com prazo: desfazer cancela o `DELETE`, e uma falha devolve o post à lista;
- toasts que somem sozinhos, toasts fixos e a ação de desfazer.

## Estrutura

```
src/app/
  core/models/        Post e Comment
  core/services/      PostsService: cache, atualização otimista, desfazer
  features/posts/     listagem (com paginação) e detalhe
  shared/             modais de confirmação e edição, toast
```

---

Jonatas Mattos · jm77 productions
