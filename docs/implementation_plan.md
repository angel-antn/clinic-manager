# Plan — Sistema de Gestión de Historias Médicas (Clínica Takemi)

## Contexto

En `docs/` está la documentación conceptual completa (requisitos funcionales, historias de
usuario, diseño de BD y guía de diseño Takemi/P5). El scaffold ya existe:

- **API** (`apps/api/`): NestJS 10 + GraphQL code-first + TypeORM + PostgreSQL, con generadores
  plop (`new_module`, `gql_operation`, `new_migration`) y marcadores `PLOP_INJECT_*` en
  `app.module.ts`. `synchronize: true` en dev → no hacen falta migraciones para desarrollar.
  Dependencias de auth ya instaladas: `@nestjs/jwt`, `bcryptjs`, `class-validator`. **Falta** todo
  lo de dominio y `@nestjs/passport`/`passport-jwt`.
- **Web** (`apps/web/`): Angular 21 standalone + signals + control flow, Apollo Angular 7 y codegen
  ya configurados. El **sistema de diseño Takemi está 100% implementado** en
  `apps/web/src/styles.css` y demostrado en `apps/web/src/app/styleguide/styleguide.component.ts`
  (botones, cards, tablas, badges, modales, animaciones). Falta auth, guards, páginas y operaciones
  GraphQL.

El objetivo: construir el sistema en **dos etapas (backend → frontend)**, cada una dividida en
**batches pequeños** para avanzar de forma ordenada y verificable.

**Antes de codificar** hay que simplificar la auth en la documentación (decisión del usuario):
login JWT normal, sin bloqueo por intentos, logout stateless, y cambio de contraseña vía OTP por
correo.

### Decisiones confirmadas
- **OTP por email real (SMTP)** con `nodemailer`.
- **El flujo OTP sirve para ambos**: cambio de contraseña autenticado *y* "olvidé mi contraseña"
  desde el login (solo pide el correo).
- **Se elimina** el "cambio obligatorio en el primer inicio de sesión" (HU-04).
- **Gráficas de estadísticas en CSS/SVG a medida** (sin librería externa), fieles a la estética Takemi.

---

## ETAPA 1 — BACKEND (`apps/api/`)

Patrón por módulo (vía `pnpm plop new_module`): `*.entity.ts` (TypeORM `@Entity` + GraphQL
`@ObjectType`), `*.service.ts`, `*.resolver.ts` (+ `dto/`), `*.module.ts` auto-registrado en
`app.module.ts`. Operaciones nuevas vía `pnpm plop gql_operation`. Enums compartidos en
`src/common/enums/`.

### Batch B1 — Entidad usuario, enums y semilla de admin
- `src/common/enums/`: `Role` (`admin` | `receptionist`) y `Sex` (`male`|`female`|`other`),
  registrados con `registerEnumType`.
- Módulo `appUser`: entidad `AppUser` con todas las columnas del diseño de BD (id UUID, name,
  last_name, email único, password_hash, role, is_active, auditoría `created_by_id`/`updated_by_id`
  self-ref, timestamps) **más** `otp_code_hash` y `otp_expires_at`. `password_hash`/`otp_code_hash`
  con `@Field` excluido (no exponer en GraphQL).
- Servicio `AppUserService` con helpers de hashing (`bcryptjs`) reutilizables.
- **Seed del primer admin**: script idempotente (`src/seed.ts` + script en `package.json`,
  p.ej. `pnpm seed`) que crea el admin inicial desde variables de entorno
  (`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`) si no existe. `created_by_id` nulo.
- **Verificación:** `pnpm seed` crea el admin; `GET /graphql/sdl` muestra el tipo `AppUser` sin
  campos sensibles.

### Batch B2 — Autenticación (login + JWT + guards)
- Instalar `@nestjs/passport`, `passport`, `passport-jwt` (+ `@types/passport-jwt`).
- Módulo `auth`: `AuthService.login(email, password)` → valida credenciales (error genérico,
  sin indicar campo) y que `is_active` sea true; devuelve `{ accessToken }` (JWT con `sub`, `role`).
- `JwtStrategy`: valida el token y **recarga el usuario desde BD comprobando `is_active`** en cada
  request (esto cubre la revocación inmediata al desactivar, RF-10, sin blacklist).
- `GqlAuthGuard` (extiende AuthGuard para contexto GraphQL), `RolesGuard` + decorador `@Roles(...)`,
  y decorador `@CurrentUser()` para inyectar el usuario autenticado en resolvers.
- `login` mutation pública; `me` query protegida. Logout es responsabilidad del cliente (no hay
  endpoint que invalide; documentarlo).
- `JWT_SECRET` y `JWT_EXPIRES_IN` en `.env`/`.env.example`.
- **Verificación:** login con el admin semilla devuelve token; `me` con token responde; sin token o
  usuario inactivo → error de autorización.

### Batch B3 — Cambio/recuperación de contraseña vía OTP (SMTP)
- `nodemailer` + `MailService` (config SMTP en env: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`,
  `SMTP_PASS`, `MAIL_FROM`). Plantilla simple de correo con el OTP.
- Mutations (públicas, basadas en el correo):
  - `requestPasswordOtp(email)`: genera OTP numérico, guarda `otp_code_hash` + `otp_expires_at`
    (~10 min), lo envía por correo. Respuesta neutra (no revela si el correo existe).
  - `resetPasswordWithOtp(email, otp, newPassword)`: valida OTP no expirado y correcto, exige
    nueva contraseña ≥ 8 chars, actualiza `password_hash`, limpia el OTP.
- Sirve para usuario autenticado (perfil) y no autenticado (olvidé contraseña). El usuario
  autenticado puede tener un atajo que use su propio correo.
- **Verificación:** `requestPasswordOtp` envía correo (verificar en bandeja/SMTP de pruebas);
  `resetPasswordWithOtp` cambia la contraseña; OTP usado/expirado es rechazado.

### Batch B4 — Gestión de usuarios (admin)
- DTOs + operaciones (todas `@Roles('admin')` salvo lo indicado):
  - `createUser(name, lastName, email, role)`: email único e inmutable; genera **contraseña
    temporal**, la devuelve **una sola vez** en la respuesta; setea `created_by_id`.
  - `users(filter?, pagination?)`: lista con nombre/apellido/email/rol/estado; filtro parcial por
    nombre o correo (`ILIKE`); paginación cuando supera 20 (page/limit + total).
  - `updateUser(id, name?, lastName?, role?)`: email no editable; setea `updated_by_id`/`updated_at`.
  - `setUserActive(id, isActive)`: desactivar/reactivar; **un admin no puede desactivarse a sí mismo**.
- **Verificación:** crear usuario muestra contraseña temporal; listar/filtrar/paginar; editar
  registra auditoría; auto-desactivación bloqueada; usuario desactivado no puede hacer login.

### Batch B5 — Pacientes
- Módulo `patient`: entidad `Patient` (id_number único e inmutable, name, last_name, birth_date,
  sex, phone, address opcional, auditoría). Habilitar extensión `pg_trgm` para búsqueda parcial.
- Operaciones (`admin` y `receptionist`):
  - `registerPatient(...)`: campos obligatorios según RF-11; id_number único.
  - `patients(search?)` / `searchPatients`: coincidencia parcial en nombre/apellido (`ILIKE`/trgm) y
    exacta en id_number; resultados para búsqueda en vivo.
  - `patient(id)`: perfil completo.
  - `updatePatient(id, ...)`: todo editable excepto id_number; auditoría.
- **Edad calculada**: `@ResolveField age` a partir de `birth_date` (no se almacena, RF-13).
- **Verificación:** registrar/buscar/ver/editar paciente; edad correcta; id_number duplicado e
  intento de editarlo son rechazados.

### Batch B6 — Historias médicas (entradas clínicas)
- Módulo `medicalRecordEntry`: entidad con `patient_id` (FK), visit_date (default hoy), reason,
  diagnosis, icd10_code (opcional), treatment, notes (opcional), auditoría. Índices por
  `patient_id`, `(patient_id, visit_date)`, `visit_date`, trgm en `diagnosis`.
- Operaciones:
  - `createMedicalEntry(...)` — **solo `admin`**; `created_by_id` = usuario actual.
  - `medicalEntries(patientId, filter?)` — `admin` y `receptionist`; orden cronológico descendente;
    filtro (solo admin) por rango de fechas y texto en diagnosis (combinables, RF-19).
  - `medicalEntry(id)` — detalle completo.
  - `updateMedicalEntry(id, ...)` — solo `admin`; auditoría.
  - `deleteMedicalEntry(id)` — solo `admin`; eliminación permanente (RF-21).
- **Verificación:** crear como admin OK / como recepcionista rechazado; listado descendente; filtros
  por fecha y diagnóstico; editar y eliminar como admin.

### Batch B7 — Estadísticas (solo admin)
- Resolver `statistics` con queries de agregación sobre `medical_record_entry` (sin tablas extra):
  - `patientVisitStats(patientId)`: total consultas, primera/última consulta, distribución por mes
    (últimos 12 meses), promedio mensual (RF-23).
  - `frequentDiagnoses(dateRange?)`: top 10 diagnósticos con conteo y porcentaje sobre el total del
    período (RF-24).
  - `globalVisitStats(granularity, dateRange?)`: total por día/semana/mes, período pico; rango por
    defecto = mes en curso (RF-25).
- Tipos GraphQL dedicados (`@ObjectType`) para cada respuesta.
- **Verificación:** las tres queries devuelven cifras correctas contra datos de prueba; acceso de
  recepcionista rechazado.

---

## ETAPA 2 — FRONTEND (`apps/web/`)

Flujo de tipos: tras cada batch de backend nuevo → `pnpm get-schema` (actualiza
`apps/web/src/graphql/api_schema.graphql`) → escribir operaciones en `fragments.gql`/`queries.gql`/
`mutations.gql` → `pnpm codegen` (genera servicios Angular tipados en `graphql/generated/graphql.ts`).
Componentes standalone + signals + control flow (`@if`, `@else`).

### Principios de responsive (obligatorio en cada batch)

- **Breakpoint único: 767px.** Por debajo es mobile, por encima desktop. Usar siempre
  `@media (max-width: 767px)` para overrides mobile. No usar breakpoints intermedios salvo
  necesidad justificada.
- **El shell ya es responsive.** El topbar + drawer del sidebar están implementados en
  `CmShellComponent`; las features no deben preocuparse por el layout exterior.
- **Páginas: `max-width` + `margin: 0 auto`.** Las páginas de lista/detalle tienen su propio
  `max-width` en su CSS. En mobile, reducir `padding` de `2rem 2.5rem` a `1.25rem 1rem`.
- **Tablas: scroll horizontal.** Cualquier tabla debe envolver su `<table>` en un div con
  `overflow-x: auto; -webkit-overflow-scrolling: touch` y la tabla con `min-width` suficiente
  (ref. `users-table`: `min-width: 560px`) para que el contenido no se aplaste antes de scrollear.
- **Divider de fila único.** No poner `border-bottom` en cada `<td>` individual. Usar
  `box-shadow: 0 1px 0 var(--border)` en `:host` del componente de fila para garantizar una sola
  línea por fila. Quitar con `:host:last-child { box-shadow: none }`.
- **Formularios — `(submit)` no `(ngSubmit)`.** Los componentes standalone no importan
  `FormsModule`, por lo que `(ngSubmit)` no dispara. Usar siempre el evento nativo `(submit)`.
- **Touch targets mínimo 44px.** Botones de acción en tablas (iconos cuadrados) deben ser al
  menos 2rem×2rem; en mobile preferir 2.75rem×2.75rem si el espacio lo permite.

### Principios de componentes (obligatorio en cada batch)

- **Pensar en componentes primero.** Antes de escribir HTML en una página, identificar qué partes
  tienen identidad propia (fila de tabla, formulario, bloque de filtros, tarjeta de detalle) y
  extraerlas a su propio componente.
- **HOC para estructura repetida.** Si varios sitios comparten la misma envoltura visual (card,
  page wrapper, sección con título), usar `cm-card`, `cm-page` u otro HOC existente. No duplicar
  estilos de estructura en cada feature.
- **Componentes compartidos en `src/app/components/`.** Cualquier pieza usada en más de un lugar
  vive ahí. Ya existen: `cm-badge`, `cm-card`, `cm-page`, `cm-modal`, `cm-icon`, `cm-button`,
  `cm-input`, `cm-sidebar`.
- **Segmentar como en `features/auth/`.** Cada feature sigue la misma estructura: `pages/` (rutas)
  y `components/` (piezas de esa feature). Una página orquesta; los componentes renderizan.
- **Componentes pequeños y legibles.** Si un template supera ~80 líneas o el TS ~100, hay algo
  extraíble. Preferir muchos componentes simples a uno complejo.
- **No duplicar estilos.** Los estilos de card, badge, botón, input y alert ya están en `styles.css`
  o en sus componentes. Reutilizar siempre.

### Batch F1 — Shell, Apollo con auth y login
- Apollo link con `Authorization: Bearer <token>` en `app.config.ts`; 401 → limpia token y redirige.
- `AuthService` (signals): token en `localStorage` bajo clave `'tk_token'`, `user()` signal, `login()`, `logout()`.
- `authGuard` y `adminGuard` (`CanActivateFn`).
- Shell (`CmShellComponent`): sidebar fijo + `<router-outlet>`. Rutas: `/login` público, `/` protegido con hijos.
- Login: `app-auth-layout` + `app-auth-card` (gradient top bar, deep shadow, max-width 23rem).
- **Credenciales de prueba:** `admin@clinic.local` / `changeme123`.

### Batch F2 — Componentes compartidos y flujo OTP
> El plan original incluía una página de perfil. Se eliminó por decisión de diseño: el cambio de
> contraseña solo es accesible desde el login (modal), no desde un perfil. No hay página de perfil.

**Librería de componentes** (`src/app/components/`):
- `cm-badge` — variantes `blue | gray | green | red | amber`; solo cambia el color, borde homologado.
- `cm-card` — HOC con inputs `title` y `description` opcionales; `:host` lleva los estilos de card.
- `cm-page` — HOC con input `title`; `:host { max-width: 44rem }`.
- `cm-modal` — inputs `title`, `description`, output `close`; cierra al hacer clic en el backdrop;
  usa `cm-icon` para el botón ✕.
- `cm-icon` — wrapper de `feather-icons` con `DomSanitizer`; inputs `name` y `size`.
- `cm-button` — variantes `primary | ghost | gradient | danger | white`; `primary` y `gradient`
  usan el mismo gradiente `135deg #0EA5E9 → #8B5CF6`; padding unificado `0.6rem 1.1rem` en todos.
- `cm-input` — ya existía; sin cambios.

**Sidebar** (`CmSidebarComponent`) rediseñado:
- Fondo blanco, borde derecho `var(--border)`.
- User-block arriba: avatar circular con gradiente, nombre + rol.
- Nav items con iconos Feather 17px + texto; label de sección "MENÚ".
- Activo: fondo `var(--accent-bg)`, color navy.
- Footer: botón `ghost` "Cerrar sesión" con icono `log-out`.

**Flujo OTP** (`OtpChangePasswordComponent`):
- Reutilizable: con `prefillEmail` (usuario autenticado) o sin él (muestra campo de correo).
- Pasos: `idle → requested → success`.
- Integrado como modal en `/login` (botón "¿Olvidaste tu contraseña?"). Modal muestra descripción.
- No hay página `/forgot-password` ni página `/profile`.

### Batch F3 — Gestión de usuarios (admin)
- Lista `tk-table` con búsqueda en vivo, badges de rol/estado, paginación >20 (RF-08).
- Modal/forma de **crear usuario** que muestra la contraseña temporal una sola vez (RF-06).
- Editar usuario (sin email) y activar/desactivar (sin auto-desactivación) (RF-09/RF-10).
- Ruta protegida con `roleGuard` admin.
- **Verificación:** CRUD de usuarios completo con permisos correctos; contraseña temporal visible una vez.

### Batch F4 — Pacientes
- **Búsqueda en vivo** (RF-14) con stagger (`tk-list`), id_number en mono, hover amarillo de fila;
  mensaje claro si no hay resultados.
- **Registrar paciente** (`tk-field`, RF-11) y **editar** (sin id_number, RF-16).
- **Perfil del paciente** (`tk-card`, RF-15): datos + **edad calculada** como anotación a lápiz;
  accesos a historia médica y a estadísticas.
- Accesible para `admin` y `receptionist`.
- **Verificación:** registrar, buscar en vivo, ver perfil con edad, editar.

### Batch F5 — Historia médica
- Listado de entradas como **recetas apiladas** (`tk-card`), orden descendente, fecha manuscrita,
  diagnóstico legible, CIE-10 en mono (RF-18).
- Crear/editar entrada — **solo admin** (formulario "bloc de recetas", fecha default hoy, RF-17);
  la recepcionista solo ve (ocultar/disablear acciones).
- Detalle de entrada y **filtros** (rango de fechas + diagnóstico, solo admin, RF-19); eliminar
  entrada (admin, RF-21).
- **Verificación:** admin crea/edita/elimina/filtra; recepcionista solo lectura; orden correcto.

### Batch F6 — Estadísticas (admin)
- Tres vistas con estética "monitor clínico" y **gráficas CSS/SVG a medida** (acento amarillo en
  serie/KPI destacados, cifras grandes en mono):
  - Visitas por paciente (RF-23): total, primera/última, distribución 12 meses, promedio.
  - Ranking de diagnósticos (RF-24): top 10 con conteo y %, filtro por fechas.
  - Estadísticas globales (RF-25): total por día/semana/mes, período pico, rango ajustable.
- Rutas protegidas con `roleGuard` admin.
- **Verificación:** las tres vistas muestran datos reales; recepcionista no puede acceder.

---

## Verificación end-to-end (al terminar)

1. `docker compose up -d` (PostgreSQL) → `cd apps/api && pnpm seed` → `pnpm start:dev`.
2. `cd apps/web && pnpm start` (http://localhost:4200).
3. Login como admin semilla → crear recepcionista (ver contraseña temporal) → login como
   recepcionista en otra sesión.
4. Recepcionista: registrar/buscar/editar paciente; ver historia médica (solo lectura).
5. Admin: crear/editar/eliminar/filtrar entradas clínicas; ver las tres estadísticas.
6. Probar OTP: "olvidé contraseña" desde login → recibir correo → cambiar contraseña → re-login.
7. Desactivar un usuario con sesión abierta → su siguiente request es rechazada (valida `is_active`).

## Archivos/áreas clave
- Docs: `docs/functional_requirements.md`, `docs/user_histories.md`, `docs/database_design.md`.
- API: `apps/api/src/app.module.ts` (auto-registro plop), `src/common/enums/`,
  `src/modules/{appUser,auth,patient,medicalRecordEntry}/`, `src/seed.ts`, `.env(.example)`.
- Web: `apps/web/src/app/app.config.ts` (Apollo + auth link), `app.routes.ts`,
  `src/styles.css` (design system — variables, botones, inputs, alerts),
  `src/app/components/` (badge, card, page, modal, icon, button, input, sidebar),
  `src/graphql/*.gql` + `generated/`.
