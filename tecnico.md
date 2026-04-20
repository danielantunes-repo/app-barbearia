# Dap Barber - Documentacao tecnica

## Stack

| Camada | Tech |
|--------|------|
| Monorepo | Turborepo + Yarn Workspaces |
| Package manager | Yarn 1.22 |
| Frontend | Next.js 15 (App Router) + React 19 + Tailwind CSS v4 |
| Client state | Zustand |
| Server state | TanStack Query v5 |
| Backend | NestJS 11 + CQRS + EventEmitter2 |
| DB | PostgreSQL 16 + Prisma 6 |
| Cache/jobs | Redis 7 + BullMQ (preparado) |
| Auth | JWT access (15min Bearer) + JWT refresh (7d httpOnly cookie) + Google OAuth (Passport) |
| Validacao | class-validator + class-transformer (backend), HTML5 + Zod-ready (frontend) |
| Icons | Lucide |
| Animacao | Framer Motion (preparado, uso minimal) |
| Fonts | Inter (body) + JetBrains Mono (display/nums) |

## Arquitetura backend (DDD + CQRS hibrido)

Cada modulo segue a estrutura:

```
modules/<feature>/
|-- domain/          - Entities, VOs, Errors, Services, Events (zero deps externas)
|-- application/
|   |-- commands/    - CQRS writes (muta estado)
|   |-- queries/     - CQRS reads (busca direto)
|   |-- dtos/        - Input DTOs (class-validator)
|   |-- mappers/     - Prisma model -> Response DTO
|   +-- <feature>.service.ts - Service alternativo para casos simples
|-- infrastructure/  - Implementacoes (Prisma repos, services externos)
|-- presentation/    - Controllers (thin), Guards, Strategies
+-- <feature>.module.ts
```

**Nota:** Modulos simples (services, clients, barbers) usam `<feature>.service.ts` em application ao inves de Commands/Queries separados. Modulos com state machine (appointments) e composicao (cash-register) mantem Services ricas. Modulo `auth` usa full CQRS com Commands/Handlers separados por operacao.

### Camadas — o que pode importar o que?

- **domain/** -> apenas domain/ e `@dap-barber/domain` (zero `@nestjs`, zero `@prisma`)
- **application/** -> domain/ + shared/
- **infrastructure/** -> domain/ + shared/ (implementa interfaces do domain)
- **presentation/** -> application/ + domain/ + shared/

Regras enforcadas no `packages/eslint-config/ddd-boundaries.js` (opcional — ativa quando adicionar a lint do apps/api).

### Auth deep dive

- Login retorna `{ accessToken, user }` no body E `Set-Cookie: dap_refresh=<token>` (httpOnly, lax, 7d)
- Frontend armazena `accessToken` em Zustand + localStorage (persist middleware)
- Axios interceptor adiciona `Authorization: Bearer <token>` em toda request
- Em 401, interceptor tenta `POST /auth/refresh` (cookie ja vem junto por `withCredentials`); se OK rota novamente com novo token
- Refresh rotates: cada refresh invalida o token antigo (hash em `RefreshToken`) e salva novo
- Logout remove cookie + limpa Zustand
- Google OAuth usa `passport-google-oauth20`; callback redireciona para frontend com token
- **Importante:** `JwtService.sign()` sempre recebe `expiresIn` como option, nunca `exp/iat` no payload (evita bug de relogio)

### Exception handling

- `DomainError` no `@dap-barber/domain` define interface base com `code`, `status`, `message`
- `DomainExceptionFilter` captura e serializa como JSON
- Erros especificos: `NotFoundError`, `ValidationError`, `ConflictError`, `UnauthorizedError`, `ForbiddenError`, `BusinessRuleError`
- No modulo auth: `InvalidCredentialsError`, `EmailAlreadyInUseError`, `BarbershopSlugTakenError`, etc.

### Event bus

- `EventBusService` implementa `IEventBus` do `@dap-barber/domain` via `@nestjs/event-emitter`
- Eventos sao publicados apos mudancas de estado (preparado, usado minimal na v1)
- Handlers reagem com `@OnEvent('<event.name>')` (framework NestJS)
- Extensivel para Redis Pub/Sub em producao

### Prisma

- Schema em `packages/database/prisma/schema.prisma`
- **Sempre use `yarn db:migrate`** (nunca `prisma db push` — quebra prod)
- Todas tabelas: `snake_case` via `@@map()`, UUID via `@db.Uuid`, soft delete via `deletedAt`
- Multi-tenant via `barbershopId` em quase todas as tabelas (FK para `barbershops`)
- Audit log generico via tabela `audit_logs`
- Decimals convertidos para `Number()` nos mappers (evita `.toFixed()` em string no frontend)

## Arquitetura frontend

### Routing (App Router)

```
app/
|-- page.tsx                  -> redirect /login
|-- layout.tsx                -> QueryProvider + global CSS + fonts
|-- globals.css               -> @import tailwindcss + tokens.css
|
|-- (auth)/                   -> Public layout
|   |-- login/page.tsx
|   +-- register/page.tsx
|
|-- (admin)/admin/            -> Admin layout (JWT + role check)
|   |-- page.tsx              -> Dashboard
|   |-- agenda/page.tsx
|   |-- clientes/page.tsx
|   |-- barbeiros/page.tsx
|   |-- servicos/page.tsx
|   |-- caixa/page.tsx
|   |-- caixa/[id]/page.tsx
|   |-- relatorios/page.tsx
|   +-- configuracoes/page.tsx
|
|-- (client)/client/          -> Client layout
|   +-- dashboard/page.tsx
|
+-- book/[slug]/page.tsx      -> Booking publico (sem login)
```

### Estado

- **Zustand** (`stores/`):
  - `auth.store.ts` — user + accessToken persistido em localStorage
  - `ui.store.ts` — theme + sidebar
- **React Query** (`hooks/`):
  - 1 hook por entidade: `useBarbers()`, `useClients()`, etc.
  - Mutations invalidam query keys correspondentes

### Design system

- `packages/ui/src/tokens/tokens.css` — tokens OKLCH injetados via `@theme {}` do Tailwind v4
- Tres temas via classe CSS:
  - default = DAY
  - `.admin-theme-sunset`
  - `.admin-theme-night`
- **Importante:** usar `bg-[var(--color-admin-surface)]`, nunca `bg-admin-surface` (Tailwind v4 arbitrary values)
- Primitivos: `Button`, `Input`, `Textarea`, `Select`, `Label`, `Badge`, `Card`, `Skeleton`
- Composites: `Modal`, `EmptyState`, `StatCard`

### CORS + Cookies

- API lida `FRONTEND_URL` do server env (nao `NEXT_PUBLIC_*`)
- Cookies: `httpOnly`, `sameSite: lax`, `domain: COOKIE_DOMAIN`
- `withCredentials: true` em todas axios requests

## Portas

| App | Porta | Env var |
|-----|-------|---------|
| web (Next.js) | 3000 | `WEB_PORT` |
| api (NestJS) | 3001 | `API_PORT` |
| notifier (futuro) | 3002 | `NOTIFIER_PORT` |
| postgres | 5432 | `DB_PORT` |
| redis | 6379 | `REDIS_PORT` |

## Testes (esqueleto preparado)

- Backend: jest + supertest (testes e2e em `apps/api/test/`)
- Frontend: react-testing-library (preparado, sem testes ainda na v1)

## Deploy (sugestao)

- **Railway:** web + api + postgres + redis (projeto unico, 4 servicos)
- Build flow: `yarn build` -> `apps/api/dist/main.js` (Node 20) + `apps/web/.next` (Next)
- Migrations: `yarn db:migrate:deploy` no step de deploy
- Secrets: `.env` do Railway com os mesmos nomes do `.env.example`

## Observacoes de qualidade

- **Verification:** `yarn verify:feature` roda type-check + lint + build + test em todo o monorepo
- **Nao usar `prisma db push`** — sempre migration
- **Nao silenciar lint/type errors** — corrigir causa raiz
- **Decimals:** sempre `Number()` nos mappers antes de responder JSON

## Pontos conhecidos para iterar

- Modulos simples usam padrao Service em vez de Commands/Queries separados (pragmatismo v1)
- Dashboard do cliente logado esta minimal (v1 deixa booking publico como principal)
- Upload de imagens nao implementado (precisa S3/Cloudinary)
- Google OAuth callback apenas redireciona, nao finaliza o fluxo de criacao de sessao (TODO: emitir token)
- Agenda do barbeiro: falta UI para editar schedule semanal (API ja existe)
