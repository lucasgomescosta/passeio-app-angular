# 🗺️ Passeio App

Aplicação web para catalogar, organizar e descobrir lugares favoritos, com galeria pública, área administrativa protegida por login (Google OAuth2) e CRUD completo de **Lugares** e **Categorias**.

Construído com **Angular 21** (modo zoneless, baseado em Signals), **TailwindCSS** e uma API REST simulada com **json-server**.

---

## ✨ Funcionalidades

- **Login com Google** (OAuth2 / OpenID Connect via `angular-oauth2-oidc`), com guarda de rota (`authGuard`) protegendo a área administrativa.
- **Galeria pública** de lugares com filtro por nome e categoria.
- **CRUD de Lugares**: cadastro, edição, listagem com busca (debounced, resolvida no backend) e paginação.
- **CRUD de Categorias**: mesmo padrão de Lugares.
- **Layout com drawer de navegação** responsivo, com item de menu ativo destacado e submenus expansíveis.
- **Perfil do usuário logado** exibido no drawer (nome, e-mail e foto, com avatar de fallback quando não há foto).
- **Notificações (toast)** para feedback de sucesso/erro.
- **Interceptor HTTP global** para tratamento de sessão expirada (401), falha de conexão e erros de servidor (5xx).
- **Confirmação de exclusão** reutilizável (dialog) e **aviso de alterações não salvas** ao sair de um formulário.
- **Skeleton de carregamento** nas listagens.

## 🧱 Stack técnica

| Camada         | Tecnologia                                                        |
| -------------- | ----------------------------------------------------------------- |
| Frontend       | Angular 21 (standalone + NgModules híbrido, zoneless, Signals)    |
| Estilo         | TailwindCSS 3                                                     |
| Autenticação   | `angular-oauth2-oidc` (Google OAuth2 / Implicit Flow)             |
| Backend (mock) | `json-server`                                                     |
| Testes         | Vitest + Angular Testing Library (`ng test`)                      |
| Build/Deploy   | Docker multi-stage + Nginx (frontend), Docker + json-server (API) |

> **Observação sobre change detection:** o projeto não usa `zone.js`. Todo estado que precisa refletir na tela é modelado com `signal()`; quando um valor precisa ser atualizado fora desse fluxo (ex. dentro de um `subscribe` que só altera uma propriedade simples), usa-se `ChangeDetectorRef.detectChanges()` explicitamente.

## 📁 Estrutura do projeto

```
src/app/
├── app-routing-module.ts     # Rotas raiz (landing page + área /paginas protegida)
├── auth-guard.ts             # Guarda de rota baseada no AuthgoogleService
├── authgoogle-service.ts     # Integração com Google OAuth2 (signal de perfil)
├── landingpage/              # Tela de login/apresentação
├── template/
│   └── layout/                # Layout com drawer de navegação + header dinâmico
├── galeria/                   # Galeria pública de lugares
├── lugares/
│   ├── lugar-cadastro/        # Formulário de cadastro/edição
│   ├── lugar-listagem/        # Listagem com busca, paginação e exclusão
│   └── lugar-service.ts
├── categorias/
│   ├── categoria-cadastro/
│   ├── categoria-listagem/
│   └── categoria.service.ts
├── shared/
│   ├── confirmation-dialog/   # Dialog de confirmação reutilizável
│   ├── toast/                 # Serviço + componente de notificações
│   └── unsaved-changes.guard.ts
└── core/
    └── error.interceptor.ts   # Interceptor HTTP global de erros
```

## ✅ Pré-requisitos

- [Node.js](https://nodejs.org/) 20+ (recomendado 22, igual à imagem Docker)
- npm 11+
- [Angular CLI](https://angular.dev/tools/cli) (`npm install -g @angular/cli`), opcional — o projeto já traz o CLI como dependência de desenvolvimento

## 🚀 Como rodar localmente

1. **Instale as dependências**

   ```bash
   npm install
   ```

2. **Suba a API mock (json-server)** — necessária para o app funcionar, em um terminal separado:

   ```bash
   npm run server
   ```

   A API sobe em `http://localhost:3000`, lendo/gravando em [api/db.json](api/db.json).

3. **Suba o frontend**

   ```bash
   npm start
   ```

   Acesse `http://localhost:4200`. O app recarrega automaticamente a cada alteração de código.

4. **Faça login com Google** na tela inicial para acessar a área `/paginas` (galeria, lugares e categorias).

### Configuração do OAuth

As credenciais do cliente Google ficam em [src/app/auth.config.ts](src/app/auth.config.ts). Para rodar com sua própria conta/projeto Google Cloud, substitua `clientId` e garanta que `http://localhost:4200` (ou a URL usada) esteja na lista de _Authorized redirect URIs_ do OAuth Client no Google Cloud Console.

## 📜 Scripts disponíveis

| Script                      | Descrição                                                                       |
| --------------------------- | ------------------------------------------------------------------------------- |
| `npm start`                 | Sobe o servidor de desenvolvimento Angular (`ng serve`)                         |
| `npm run build`             | Gera o build de produção em `dist/`                                             |
| `npm run watch`             | Build em modo watch (desenvolvimento)                                           |
| `npm test`                  | Executa os testes unitários (Vitest)                                            |
| `npm run server`            | Sobe a API mock com os dados de desenvolvimento (`api/db.json`)                 |
| `npm run server:production` | Sobe a API mock com os dados de produção (`api/db.production.json`), porta 4000 |

## 🌍 Ambientes

| Arquivo                                       | `apiUrl`                | Uso                                              |
| --------------------------------------------- | ----------------------- | ------------------------------------------------ |
| `src/environments/environment.ts`             | `http://localhost:3000` | Padrão / desenvolvimento                         |
| `src/environments/environment.development.ts` | `http://localhost:3000` | `ng serve` (development)                         |
| `src/environments/environment.production.ts`  | `/api`                  | Build de produção (`--configuration production`) |

> Em produção o app chama `/api/*` (URL relativa) e o Nginx faz o proxy para o backend real através da variável de ambiente `API_UPSTREAM` (ver seção Docker abaixo). Isso evita hardcodar host/porta do backend no bundle do frontend.

## 🐳 Docker

O projeto tem dois Dockerfiles independentes: um para o frontend (Angular + Nginx) e outro para a API mock (json-server).

### Frontend ([Dockerfile](Dockerfile))

Build multi-stage: compila o Angular e serve os arquivos estáticos com Nginx, incluindo fallback de rotas SPA, headers básicos de segurança e proxy de `/api/*` para o backend real ([nginx.conf](nginx.conf)).

O host/porta do backend é configurado via variável de ambiente `API_UPSTREAM` (padrão `api:4000`, útil em uma rede Docker/compose onde o serviço da API se chama `api`):

```bash
docker build -t passeio-app .
docker run -p 8080:80 -e API_UPSTREAM=meu-backend:4000 passeio-app
```

### API mock ([api/Dockerfile](api/Dockerfile))

```bash
docker build -t passeio-api ./api
docker run -p 4000:4000 passeio-api
```

## 🧪 Testes

```bash
npm test
```

Executa a suíte com Vitest. Os testes cobrem, entre outros, o `authGuard` e o componente raiz (`app.spec.ts`).

## 🔒 Segurança

- A área `/paginas` é protegida por `authGuard`, que verifica se há um perfil autenticado (`AuthgoogleService`) antes de liberar o acesso.
- Erros HTTP 401 disparam logout automático e redirecionamento para a tela de login (ver [core/error.interceptor.ts](src/app/core/error.interceptor.ts)).
- O Nginx do frontend define headers de segurança básicos (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `X-XSS-Protection`).

## 📚 Recursos adicionais

Para mais informações sobre o Angular CLI, incluindo referência detalhada de comandos, acesse [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli).
