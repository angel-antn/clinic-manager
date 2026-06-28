# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

| Layer | Technology |
|---|---|
| Backend API | NestJS 10 + GraphQL (code-first) + TypeORM + PostgreSQL 17 |
| Web frontend | Angular 21 + Apollo Angular |
| Monorepo | pnpm workspaces |

## Commands

### Root

```bash
pnpm install          # install all workspace dependencies
pnpm dev              # start all dev services (API + Web + codegen watch)
pnpm get-schema       # fetch GraphQL SDL from running API → apps/web/src/graphql/api_schema.graphql
pnpm codegen          # run graphql-codegen for the web app
docker compose up -d  # start PostgreSQL (required before running the API)
```

### API (`apps/api/`)

```bash
pnpm start:dev        # NestJS with watch mode
pnpm build            # compile to dist/
pnpm plop             # interactive code generator (see Plop generators below)
```

### Web (`apps/web/`)

```bash
pnpm start            # Angular dev server (http://localhost:4200)
pnpm build            # production build
pnpm codegen          # one-shot graphql-codegen
pnpm codegen:watch    # codegen in watch mode
```

## Architecture

### GraphQL: code-first, schema-auto-generated

The API uses NestJS GraphQL in **code-first** mode. The schema (`apps/api/src/schema.gql`) is auto-generated from TypeScript decorators — never edit it directly. `TypeOrmModule` uses `synchronize: true` in non-production environments (schema is synced automatically from entities; migrations are only needed for production).

The SDL is exposed at `GET /graphql/sdl` via `SdlController` so the web codegen can fetch it without introspection queries.

### API module structure

Each feature lives under `apps/api/src/modules/<camelCaseName>/` with four files:

- `<name>.entity.ts` — TypeORM `@Entity` + GraphQL `@ObjectType` in one class
- `<name>.service.ts` — `@Injectable` with the TypeORM repository injected
- `<name>.resolver.ts` — GraphQL `@Resolver` with `@Query`/`@Mutation` methods; DTOs live in `dto/`
- `<name>.module.ts` — NestJS module with `TypeOrmModule.forFeature([Entity])`

Modules are auto-registered in `apps/api/src/app.module.ts` via plop (see `/* PLOP_INJECT_IMPORT */` / `/* PLOP_INJECT_MODULE */` markers — do not remove these comments).

### Web GraphQL integration

The Angular app consumes the API exclusively through Apollo Angular. The workflow:

1. `get_api_schema.sh` → fetches SDL → `apps/web/src/graphql/api_schema.graphql`
2. Edit `fragments.gql`, `queries.gql`, `mutations.gql` in `apps/web/src/graphql/`
3. `codegen.sh` → generates `apps/web/src/graphql/generated/graphql.ts` (typed Angular services per operation)

The generated services are Angular-injectable (`@Injectable`) and wrap Apollo operations with full TypeScript types. Import them directly in components.

## Plop generators (from `apps/api/`)

```bash
pnpm plop new_module      # Entity + Service + Resolver + Module + auto-registers in app.module.ts
pnpm plop gql_operation   # Input DTO + injects method stub into existing resolver
pnpm plop new_migration   # TypeORM migration file in src/migrations/
```

`gql_operation` appends to the resolver using `/* PLOP_INJECT_QUERY */` and `/* PLOP_INJECT_MUTATION */` markers — keep these in generated resolvers.

## Production

```bash
docker compose -f docker-compose.prod.yaml up -d --build
```

API + PostgreSQL in Docker. `synchronize` is disabled; run migrations manually in production.
