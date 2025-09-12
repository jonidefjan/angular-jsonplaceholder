# Angular Teste

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.3.1.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

# Angular JSONPlaceholder

Resumo rápido

- App Angular que consome a API pública JSONPlaceholder para gerenciar Posts e Comentários.
- Implementações notáveis: cache otimista em memória, desfazer exclusão via toast, modais acessíveis, loaders e paginação cliente.

Como rodar (desenvolvimento)

1. Instale dependências (uma vez):

```powershell
cd 'C:\Users\jonid\Documents\Testes\angular-test\angular-jsonplaceholder'
npm install
```

2. Inicie o servidor de desenvolvimento:

```powershell
npm run dev
```

Abra http://localhost:4200/ no navegador.

Testes manuais importantes

- Fluxo excluir → desfazer:

  - Excluir um post. Aparecerá um toast com o botão `Desfazer`.
  - Ao clicar `Desfazer` (ou pressionar Enter quando focado), a remoção é cancelada imediatamente.
  - Se não desfizer em até 5s, a exclusão é enviada ao servidor.

- Paginação e itens por página:

  - Use o seletor `Itens por página` para alterar quantos posts são exibidos por página.
  - Use `Anterior` / `Próxima` para navegar entre páginas.

Arquivos importantes

- `src/app/core/services/posts.service.ts` — cache otimista, soft-delete/restore.
- `src/app/features/posts` — listagem e detalhe. `posts-list` tem paginação cliente.
- `src/app/shared/toast` — componente e serviço de toast com ação/desfazer e suporte `srText`.

Assinado: Jonatas Mattos — Front-end Senior (Angular) — Licenciado por: jm77 productions desenvolvimento ltda
