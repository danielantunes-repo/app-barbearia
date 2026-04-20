# Dap Barber

SaaS completo para gestao de barbearias — agenda, clientes, caixa, comissoes e relatorios.

**Stack:** Next.js 15 + NestJS 11 + Prisma 6 + PostgreSQL 16 + Redis + Turborepo

---

## Primeiros passos

### 1. Pre-requisitos

- Node.js 20+
- Yarn 1.22+ (`npm i -g yarn`)
- Docker + Docker Compose

### 2. Instalar dependencias

```bash
yarn install
```

### 3. Subir Postgres + Redis

```bash
yarn docker:up
```

### 4. Gerar Prisma client + rodar migrations + seed

```bash
yarn db:generate
yarn db:migrate
yarn db:seed
```

O seed cria:
- Barbearia demo: `dap-barber-demo`
- **Owner:** `owner@dapbarber.demo` / `admin123`
- **Barbeiro:** `barber@dapbarber.demo` / `admin123`
- **Cliente:** `cliente@dapbarber.demo` / `admin123`
- 3 servicos (Corte, Barba, Combo)

### 5. Rodar em dev

```bash
yarn dev
```

Abre:
- **Web:** http://localhost:3000
- **API:** http://localhost:3001
- **Health check:** http://localhost:3001/health

Login em http://localhost:3000/login com qualquer usuario do seed.

---

## Estrutura

```
dap-barber/
|-- apps/
|   |-- api/          NestJS 11 + DDD + CQRS (9 modulos)
|   +-- web/          Next.js 15 + App Router + Tailwind v4
|
+-- packages/
    |-- domain/       VOs, errors, events (zero deps)
    |-- database/     Schema Prisma + seed
    |-- shared-types/ DTOs compartilhados
    |-- ui/           Design system OKLCH + primitivos
    |-- tsconfig/     TS configs compartilhados
    +-- eslint-config/Rules de DDD + Tailwind v4
```

## Scripts

| Script | O que faz |
|--------|-----------|
| `yarn dev` | Liga web + api em paralelo |
| `yarn dev:api` | So o backend |
| `yarn dev:web` | So o frontend |
| `yarn build` | Build completo (turbo cache) |
| `yarn db:studio` | Prisma Studio em 5555 |
| `yarn db:migrate` | Criar/aplicar migration |
| `yarn db:seed` | Popular dados demo |
| `yarn type-check` | TS em todo o monorepo |
| `yarn lint` | ESLint em todo o monorepo |
| `yarn test` | Testes em todo o monorepo |
| `yarn verify:feature` | Type-check + lint + build + test |

## Modulos do dominio (apps/api)

| Modulo | Responsabilidade |
|--------|------------------|
| `auth` | JWT access + refresh httpOnly + Google OAuth + cadastro de barbearia/cliente |
| `users` | Perfil, senha, tema |
| `barbershops` | Dados da barbearia + horario de funcionamento |
| `barbers` | CRUD de barbeiros + agenda semanal + servicos que fazem |
| `services` | Catalogo de servicos (preco, duracao, categoria) |
| `clients` | CRM + historico + fidelidade |
| `appointments` | Agendamentos + availability query + state machine |
| `cash-register` | Comanda aberta + itens + pagamento (PIX/cartao/dinheiro) |
| `reports` | Dashboard + revenue por periodo/barbeiro/servico |

## Rotas frontend

### Publico
- `/` - Redireciona para login
- `/login`, `/register` - Auth
- `/book/[slug]` - Agendamento publico (wizard 4 passos)

### Admin (OWNER, ADMIN, BARBER)
- `/admin` - Dashboard
- `/admin/agenda` - Grid de agendamentos do dia
- `/admin/clientes` - CRM
- `/admin/barbeiros` - Equipe
- `/admin/servicos` - Catalogo
- `/admin/caixa` - Comandas abertas
- `/admin/caixa/[id]` - Comanda (itens + pagamento)
- `/admin/relatorios` - Revenue + rankings
- `/admin/configuracoes` - Dados da barbearia

### Cliente (CLIENT)
- `/client/dashboard` - Agendamentos + fidelidade

## URLs da API (resumo)

| Metodo | Rota | Role |
|--------|------|------|
| POST | `/api/auth/login` | public |
| POST | `/api/auth/register/barbershop` | public |
| POST | `/api/auth/register/client` | public |
| POST | `/api/auth/refresh` | public (cookie) |
| POST | `/api/auth/logout` | public |
| GET | `/api/users/me` | * |
| GET | `/api/barbershops/by-slug/:slug` | public |
| GET | `/api/barbershops/current` | * |
| PATCH | `/api/barbershops/current` | OWNER/ADMIN |
| GET | `/api/services` | * |
| GET | `/api/services/public/:slug` | public |
| POST | `/api/services` | OWNER/ADMIN |
| GET | `/api/barbers` | * |
| GET | `/api/barbers/public/:slug` | public |
| POST | `/api/barbers` | OWNER/ADMIN |
| GET | `/api/clients` | OWNER/ADMIN/BARBER |
| GET | `/api/appointments?date=YYYY-MM-DD` | * |
| GET | `/api/appointments/availability/:slug` | public |
| POST | `/api/appointments/public/:slug` | public |
| POST | `/api/appointments` | * |
| PATCH | `/api/appointments/:id/confirm\|start\|complete\|cancel` | OWNER/ADMIN/BARBER |
| GET | `/api/cash-register/open` | OWNER/ADMIN/BARBER |
| POST | `/api/cash-register` | OWNER/ADMIN/BARBER |
| POST | `/api/cash-register/:id/payment` | OWNER/ADMIN/BARBER |
| GET | `/api/reports/dashboard` | OWNER/ADMIN |
| GET | `/api/reports/revenue` | OWNER/ADMIN |

Todas as rotas `*` exigem JWT no header `Authorization: Bearer <token>`.

## Variaveis de ambiente

Ver `.env.example`. As principais:

- `DATABASE_URL` — Postgres
- `REDIS_URL` — Redis
- `JWT_ACCESS_SECRET` + `JWT_REFRESH_SECRET` — 32+ chars
- `FRONTEND_URL` — backend CORS
- `NEXT_PUBLIC_API_URL` — frontend apontando para backend
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — opcional (OAuth)

## Documentacao adicional

- [projeto.md](./projeto.md) - Visao de produto e dominio
- [tecnico.md](./tecnico.md) - Arquitetura e decisoes tecnicas
