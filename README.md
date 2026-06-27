# Clinic Manager

NestJS + GraphQL + PostgreSQL + Angular + Flutter monorepo scaffold.

## Stack

| Layer | Technology |
|---|---|
| Backend API | NestJS 10 + GraphQL (code-first) + PostgreSQL |
| Web frontend | Angular 21 + PrimeNG 18 + Tailwind CSS 3 |
| Mobile app | Flutter 3.27.4 (via FVM) |
| Database | PostgreSQL 17 |

---

## Prerequisites

Install the following tools before getting started:

### Node.js & pnpm
- **Node.js** v22+ — https://nodejs.org
- **pnpm** v10+ — https://pnpm.io/installation

### Angular CLI
```bash
npm install -g @angular/cli@21
```

### Nest CLI
```bash
npm install -g @nestjs/cli
```

### FVM (Flutter Version Manager)
```bash
dart pub global activate fvm
# Then install the required Flutter version:
fvm install 3.27.4
```

### Docker
- **Docker Desktop** — https://www.docker.com/products/docker-desktop (required for the PostgreSQL container)

---

## Setup

### 1. Install Node dependencies

From the project root:

```bash
pnpm install
```

This installs dependencies for `apps/api` and `apps/web` via pnpm workspaces — no need to run install separately in each app.

### 2. Install Flutter dependencies

```bash
cd apps/mobile
fvm flutter pub get
cd ../..
```

### 3. Configure environment

```bash
cp apps/api/.env.example apps/api/.env
```

The default values work with the local Docker PostgreSQL. Edit `apps/api/.env` if you need to change anything.

### 4. Start PostgreSQL

```bash
docker compose up -d
```

PostgreSQL will be available at `postgresql://postgres:postgres@localhost:5432/clinic_manager_db`.

---

## Running the project (development)

```bash
bash dev.sh
```

This will:
1. Kill any process on ports 3000 and 4200
2. Launch three parallel processes via `run-pty`:

| Process | URL |
|---|---|
| NestJS API | http://localhost:3000/graphql |
| Angular Web | http://localhost:4200 |
| GQL Codegen (watch) | — |

---

## GraphQL codegen workflow

### Step 1 — Fetch the schema from the running API

The API must be running before fetching the schema.

```bash
bash get_api_schema.sh
```

This calls `GET http://localhost:3000/graphql/sdl` and saves the SDL to:
- `apps/mobile/lib/graphql/api_schema.graphql`
- `apps/web/src/graphql/api_schema.graphql`

### Step 2 — Add your operations

Edit the placeholder files:

| App | File | Purpose |
|---|---|---|
| Angular | `apps/web/src/graphql/fragments.gql` | Shared fragments |
| Angular | `apps/web/src/graphql/queries.gql` | Query operations |
| Angular | `apps/web/src/graphql/mutations.gql` | Mutation operations |
| Flutter | `apps/mobile/lib/graphql/fragments.graphql` | Shared fragments |
| Flutter | `apps/mobile/lib/graphql/queries.graphql` | Query operations |
| Flutter | `apps/mobile/lib/graphql/mutations.graphql` | Mutation operations |

### Step 3 — Generate types

```bash
bash codegen.sh
```

This runs:
- **Angular**: `graphql-codegen` → outputs `apps/web/src/graphql/generated/graphql.ts`
- **Flutter**: `build_runner` → outputs `apps/mobile/lib/graphql/__generated__/`

The Angular codegen also runs in watch mode when `dev.sh` is active (third pane in run-pty).

---

## Production

Build and start the API + PostgreSQL with Docker:

```bash
docker compose -f docker-compose.prod.yaml up -d --build
```

- API available at http://localhost:3000
- No source code is mounted; the container runs the compiled build

---

## Code generation (plop)

Plop automates the boilerplate for the API. All generators run from `apps/api/`:

```bash
cd apps/api
pnpm plop
```

### Generators

| Generator | What it creates |
|---|---|
| `new_module` | Entity + Service + Resolver + Module — auto-registered in `app.module.ts` |
| `gql_operation` | Input DTO file + method injected into an existing resolver |
| `new_migration` | TypeORM migration file in `src/migrations/` |

### Example: adding a full module from scratch

Say you want a `Product` entity with a query and a mutation.

**Step 1 — Create the module**

```bash
pnpm plop new_module
# Module name PascalCase: Product
```

This generates:

```
src/modules/product/
├── product.entity.ts     ← TypeORM entity + GraphQL @ObjectType
├── product.service.ts    ← Injectable with repository injected
├── product.resolver.ts   ← GraphQL resolver (empty, ready for operations)
└── product.module.ts     ← NestJS module with TypeOrmModule.forFeature
```

And appends to `app.module.ts`:

```ts
import { ProductModule } from './modules/product/product.module';
// ...
ProductModule,
```

**Step 2 — Add your fields to the entity**

Open `src/modules/product/product.entity.ts` and define the columns:

```ts
@ObjectType()
@Entity()
export class Product {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column()
  name: string;

  @Field()
  @Column('decimal')
  price: number;

  @Field()
  @CreateDateColumn()
  createdAt: Date;

  @Field()
  @UpdateDateColumn()
  updatedAt: Date;
}
```

**Step 3 — Add a query**

```bash
pnpm plop gql_operation
# Operation type: Query
# Module namespace: product
# Operation name: getProduct
```

This creates `src/modules/product/dto/getProduct.input.ts` and injects into the resolver:

```ts
@Query(() => String)
async getProduct(@Args('input') input: GetProductInput): Promise<string> {
  // TODO: implement
}
```

**Step 4 — Add a mutation**

```bash
pnpm plop gql_operation
# Operation type: Mutation
# Module namespace: product
# Operation name: createProduct
```

**Step 5 — Implement**

Edit the generated DTOs, update the return types, and wire up the service:

```ts
// product.service.ts
async findById(id: string): Promise<Product> {
  return this.repository.findOneByOrFail({ id });
}

async create(name: string, price: number): Promise<Product> {
  return this.repository.save(this.repository.create({ name, price }));
}
```

```ts
// product.resolver.ts
@Query(() => Product)
async getProduct(@Args('input') input: GetProductInput): Promise<Product> {
  return this.productService.findById(input.id);
}

@Mutation(() => Product)
async createProduct(@Args('input') input: CreateProductInput): Promise<Product> {
  return this.productService.create(input.name, input.price);
}
```

**Step 6 — Create a migration**

```bash
pnpm plop new_migration
# Migration name PascalCase: AddProductTable
```

Creates `src/migrations/{timestamp}-addProductTable.ts` with the TypeORM `up` / `down` structure ready to fill in.

---

## Project structure

```
clinic-manager/
├── apps/
│   ├── api/                    NestJS + GraphQL + PostgreSQL (TypeORM)
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   └── graphql/
│   │   │       └── sdl.controller.ts   GET /graphql/sdl
│   │   ├── Dockerfile
│   │   └── .env.example
│   ├── web/                    Angular 21
│   │   ├── src/
│   │   │   ├── app/
│   │   │   └── graphql/
│   │   │       ├── api_schema.graphql  (auto-generated)
│   │   │       ├── fragments.gql
│   │   │       ├── queries.gql
│   │   │       ├── mutations.gql
│   │   │       └── generated/          (auto-generated)
│   │   └── codegen.ts
│   └── mobile/                 Flutter 3.27.4
│       ├── lib/
│       │   ├── main.dart
│       │   ├── router/
│       │   │   └── app_router.dart
│       │   ├── graphql/
│       │   │   ├── api_schema.graphql  (auto-generated)
│       │   │   ├── fragments.graphql
│       │   │   ├── queries.graphql
│       │   │   ├── mutations.graphql
│       │   │   └── __generated__/      (auto-generated)
│       │   └── i18n/
│       │       └── en.i18n.json
│       ├── build.yaml
│       └── pubspec.yaml
├── docker-compose.yaml         PostgreSQL only (local dev)
├── docker-compose.prod.yaml    API + PostgreSQL (production)
├── pnpm-workspace.yaml         pnpm workspace config
├── dev.sh                      Start all dev services
├── run-pty.json                PTY process config
├── get_api_schema.sh           Fetch SDL from API
└── codegen.sh                  Generate types for all clients
```
