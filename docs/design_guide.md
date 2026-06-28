# Guía de Diseño — Clínica de Takemi

> UI del Sistema de Gestión de Historias Médicas inspirada en el menú de la **clínica de Tae Takemi**
> en _Persona 5 Royal_: base **azul clínico**, acento **amarillo**, motivo de **bloc de recetas /
> portapapeles** e iconografía médica. Usamos **CSS puro (sin Tailwind)** para poder reproducir esta
> estética con fidelidad total.

Este documento es la fuente de verdad visual. Toda pantalla nueva debe poder justificarse contra estas
directrices. Los bloques de código son **copiables tal cual** a `apps/web/src/styles.css` y a los
estilos de componente Angular.

---

## 1. Filosofía de diseño

Persona 5 tiene dos lenguajes visuales. El **general** —rojo/negro/blanco, recortes de periódico,
diagonales agresivas— es el de los Ladrones Fantasma. El **personal de Takemi** es distinto y deliberado:
azul clínico, sereno, con estética de **bloc de recetas** y un toque manuscrito a lápiz. Nosotros
tomamos **el de Takemi** porque es el que encaja con una clínica, y le robamos a P5 su **energía de
movimiento y su geometría diagonal**.

La tensión central de este proyecto:

> **Espectáculo P5 ⇄ Legibilidad clínica.**

Se resuelve con una regla rectora que no se negocia:

- Las **fuentes display/manuscritas**, los **cortes diagonales** y los **efectos agresivos** son para el
  **chrome**: títulos, navegación, cabeceras, botones, transiciones, acentos.
- Los **datos clínicos** (diagnósticos, tratamientos, identificaciones, fechas, cifras) van **siempre en
  fuente legible, alto contraste y sin deformación**. Un médico tiene que poder leer un diagnóstico de un
  vistazo, sin pelear con la tipografía.

El estilo envuelve la información; nunca la entorpece.

---

## 2. Dualidad de superficies

El sistema vive en **dos capas** que conviven en cada pantalla. Internalizar esto es la mitad de la guía.

| Capa | Qué es | Color base | Tono |
|---|---|---|---|
| **Chrome oscuro** | Shell de la app, sidebar, cabeceras, barras, fondos | Azul marino profundo (`--tk-navy-*`) | Serio, dramático, "consultorio en penumbra" |
| **Papel de receta** | Tarjetas de contenido, fichas clínicas, formularios, tablas | Azul-blanco claro con líneas pautadas (`--tk-paper`) | Limpio, clínico, legible |

El **amarillo** (`--tk-amber-400`) atraviesa ambas capas con un único significado: **acción, selección y
foco**. Si algo es amarillo, es porque el usuario puede actuar sobre ello o está actualmente activo. No
se usa amarillo como mero decorado.

```
┌──────────────────────────────────────────────┐  ← chrome marino (navy-900)
│  ▌ CLÍNICA TAKEMI          ☰  ⌬  🧬   [ Dr. ] │
│ ┌────────────┐  ┌───────────────────────────┐ │
│ │  SIDEBAR   │  │  ░░░ PAPEL DE RECETA ░░░   │ │  ← papel claro
│ │ ▸ Pacientes│  │  ─────────────────────────  │ │  ← líneas pautadas
│ │ ▸ Usuarios │  │  Nombre .................   │ │
│ │ ▸ Stats    │  │  Diagnóstico ...........    │ │
│ │            │  │             [ GUARDAR ◤ ]   │ │  ← acción amarilla
│ └────────────┘  └───────────────────────────┘ │
└──────────────────────────────────────────────┘
```

---

## 3. Paleta de color

| Token | Hex | Uso |
|---|---|---|
| `--tk-navy-900` | `#0A1A33` | Fondo más profundo de la app |
| `--tk-navy-800` | `#0E2647` | Paneles, sidebar |
| `--tk-navy-700` | `#143356` | Superficies elevadas sobre el chrome |
| `--tk-blue-600` | `#1D5FA8` | Azul primario (botón secundario, enlaces) |
| `--tk-blue-500` | `#2C8AC9` | Azul medio, hovers de chrome |
| `--tk-cyan-400` | `#4FC3E8` | Línea de acento clínica, gráficas, detalles |
| `--tk-paper` | `#EAF2FA` | Fondo del "papel de receta" (cards, forms) |
| `--tk-paper-line` | `#B9D2E8` | Líneas pautadas del bloc |
| `--tk-graphite` | `#2B3A4A` | Texto sobre papel (tinta/lápiz) |
| `--tk-amber-400` | `#FFC83D` | **Acento: acción, selección, foco** |
| `--tk-amber-500` | `#F5A623` | Amber oscuro (hover/active del acento) |
| `--tk-ink` | `#EDF4FB` | Texto principal sobre chrome oscuro |
| `--tk-ink-muted` | `#9DB4CC` | Texto secundario/labels sobre chrome |
| `--tk-ok` | `#3FB389` | Estado correcto (activo, éxito) |
| `--tk-warn` | `#F5A623` | Aviso |
| `--tk-danger` | `#E5484D` | Peligro/eliminación (uso parco) |

```css
:root {
  /* Chrome oscuro (shell) */
  --tk-navy-900: #0A1A33;
  --tk-navy-800: #0E2647;
  --tk-navy-700: #143356;

  /* Azules clínicos */
  --tk-blue-600: #1D5FA8;
  --tk-blue-500: #2C8AC9;
  --tk-cyan-400: #4FC3E8;

  /* Papel de receta */
  --tk-paper: #EAF2FA;
  --tk-paper-line: #B9D2E8;
  --tk-graphite: #2B3A4A;

  /* Acento (amarillo Takemi) */
  --tk-amber-400: #FFC83D;
  --tk-amber-500: #F5A623;

  /* Texto sobre chrome */
  --tk-ink: #EDF4FB;
  --tk-ink-muted: #9DB4CC;

  /* Estados clínicos (uso parco) */
  --tk-ok: #3FB389;
  --tk-warn: #F5A623;
  --tk-danger: #E5484D;
}
```

**Reglas de color**

- El rojo (`--tk-danger`) **solo** para acciones destructivas o alertas críticas. No es un color de marca.
- Contraste mínimo **WCAG AA** en cualquier dato clínico: texto graphite sobre papel y texto ink sobre
  navy ya cumplen; verifícalo si introduces combinaciones nuevas.
- Amarillo sobre navy = excelente contraste; **amarillo sobre papel claro es ilegible para texto** → en
  papel, el amarillo solo como relleno de botón/borde de foco, nunca como color de texto.

---

## 4. Tipografía

Cuatro roles, cuatro fuentes. Todas en Google Fonts (fáciles de cargar en Angular, ver §12).

| Rol | Fuente | Uso |
|---|---|---|
| **Display / etiqueta clínica** | `Saira Condensed` (alt: `Oswald`) | Títulos, nav, cabeceras de sección, etiquetas tipo sello. Condensada, en MAYÚSCULAS con `letter-spacing`. |
| **Manuscrita (lápiz)** | `Caveat` (alt: `Kalam`) | Fechas, anotaciones, "firma" del médico, encabezado del bloc de recetas. El toque humano de Takemi. |
| **Cuerpo / UI** | `IBM Plex Sans` | Todo el texto de interfaz y datos clínicos legibles. Tono técnico-clínico, altísima legibilidad. |
| **Datos / mono** | `IBM Plex Mono` | Nº de identificación, códigos CIE-10/ICD-10, IDs, cifras de estadísticas. |

```css
:root {
  --tk-font-display: "Saira Condensed", "Oswald", system-ui, sans-serif;
  --tk-font-hand: "Caveat", "Kalam", cursive;
  --tk-font-sans: "IBM Plex Sans", system-ui, -apple-system, sans-serif;
  --tk-font-mono: "IBM Plex Mono", ui-monospace, monospace;

  /* Escala tipográfica */
  --tk-fs-display: 2.5rem;   /* títulos de pantalla */
  --tk-fs-h1: 1.75rem;
  --tk-fs-h2: 1.25rem;
  --tk-fs-body: 1rem;
  --tk-fs-small: 0.8125rem;  /* labels, metadatos */
  --tk-lh-body: 1.55;        /* aire para lectura clínica */
}

/* Título de pantalla: condensada, en versalitas, con énfasis */
.tk-title {
  font-family: var(--tk-font-display);
  font-size: var(--tk-fs-display);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-weight: 700;
  color: var(--tk-ink);
}

/* Anotación a lápiz (fechas, firmas) */
.tk-hand {
  font-family: var(--tk-font-hand);
  font-size: 1.35rem;
  color: var(--tk-graphite);
  transform: rotate(-1.5deg);   /* leve inclinación "a mano" */
}

/* Datos clínicos: SIEMPRE legibles */
.tk-data {
  font-family: var(--tk-font-sans);
  font-size: var(--tk-fs-body);
  line-height: var(--tk-lh-body);
  color: var(--tk-graphite);   /* sobre papel */
}

/* Códigos e identificadores */
.tk-code {
  font-family: var(--tk-font-mono);
  letter-spacing: 0.02em;
}
```

**Reglas de tipografía**

- La fuente display y la manuscrita son **decorativas**: prohibidas para párrafos o datos clínicos densos.
- El truco P5 de "una letra con fondo invertido" en los títulos sí está permitido (ver §5), pero solo en
  títulos de pantalla, nunca en contenido.
- Códigos CIE-10 e identificaciones **siempre en mono** para evitar confusión entre caracteres (0/O, 1/l).

---

## 5. Geometría y forma

El ADN visual de P5: **nada es perfectamente recto ni redondeado**. Diagonales, bordes duros y sombras
planas con desplazamiento.

```css
:root {
  --tk-skew: -8deg;                         /* inclinación canónica */
  --tk-border: 2px solid var(--tk-navy-900);
  --tk-shadow-hard: 6px 6px 0 rgba(0, 0, 0, 0.40);   /* sombra plana P5 */
  --tk-shadow-hard-amber: 6px 6px 0 var(--tk-amber-500);
  --tk-clip-corner: polygon(0 0, 100% 0, 100% 80%, 92% 100%, 0 100%); /* esquina recortada */
}

/* Esquina diagonal recortada (sello de receta) */
.tk-cut {
  clip-path: var(--tk-clip-corner);
}

/* Bloque "sello": una palabra con fondo invertido, inclinada (motivo P5) */
.tk-stamp {
  display: inline-block;
  font-family: var(--tk-font-display);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  background: var(--tk-amber-400);
  color: var(--tk-navy-900);
  padding: 0.15em 0.5em;
  transform: skewX(var(--tk-skew));
  box-shadow: var(--tk-shadow-hard);
}
```

**Reglas de forma**

- Bordes **duros de 2px** sobre navy; cero `border-radius` salvo elementos verdaderamente circulares
  (avatar, punto de estado).
- Sombras **planas con offset** (`6px 6px 0`), nunca blur difuso tipo Material.
- El skew (`-8deg`) es el ángulo de la casa: úsalo en botones, sellos e indicadores activos. Mantenerlo
  consistente es lo que da cohesión "P5".
- Al inclinar un contenedor con `skewX`, **contra-inclina el texto interior** (`skewX(8deg)`) para que
  el contenido quede recto y legible.

---

## 6. Iconografía y motivos

El imaginario de la clínica de Takemi. Úsalo para reforzar el tema, no para saturar.

- **Hélice de ADN** 🧬 — motivo decorativo recurrente (cabeceras, fondos, separadores sutiles).
- **Cruz médica** ✚ — branding, favicon, marcador de la app.
- **Píldora / cápsula / jeringa** — iconos de acciones relacionadas con tratamiento.
- **Silueta del doctor con portapapeles** — guiño a la pantalla de tienda de Takemi; ideal en el login.
- **Bloc de recetas y líneas pautadas** — patrón de fondo de las cards de contenido.
- **Sellos** ("CONFIDENCIAL", "ACTIVO", "REGISTRADO") — para estados y badges (ver §8).

Las líneas pautadas del papel se logran con un gradiente repetido, sin imágenes:

```css
.tk-ruled {
  background-color: var(--tk-paper);
  background-image: repeating-linear-gradient(
    to bottom,
    transparent 0,
    transparent 31px,
    var(--tk-paper-line) 31px,
    var(--tk-paper-line) 32px
  );
}
```

---

## 7. Motion (máximo estilo P5)

El movimiento es protagonista, igual que en el juego: menús que entran de golpe, listas que aparecen
escalonadas, hovers que reaccionan. Energía alta y **snap** (arranque rápido, frenada seca).

```css
:root {
  --tk-ease-snap: cubic-bezier(0.2, 0.9, 0.1, 1);
  --tk-ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
  --tk-dur-fast: 180ms;
  --tk-dur-base: 240ms;
  --tk-dur-slow: 320ms;
}

/* Transición de página: barrido diagonal azul → amarillo */
@keyframes tk-wipe {
  0%   { transform: translateX(-110%) skewX(var(--tk-skew)); }
  100% { transform: translateX(110%)  skewX(var(--tk-skew)); }
}
.tk-page-wipe::after {
  content: "";
  position: fixed;
  inset: -20% -20%;
  background: linear-gradient(120deg, var(--tk-blue-600) 0 60%, var(--tk-amber-400) 60% 100%);
  animation: tk-wipe var(--tk-dur-slow) var(--tk-ease-snap) forwards;
  pointer-events: none;
  z-index: 9999;
}

/* Entrada escalonada de listas (pacientes, usuarios, entradas clínicas) */
@keyframes tk-slide-in {
  from { opacity: 0; transform: translateX(-24px) skewX(var(--tk-skew)); }
  to   { opacity: 1; transform: translateX(0) skewX(0deg); }
}
.tk-list > * {
  animation: tk-slide-in var(--tk-dur-base) var(--tk-ease-snap) both;
}
.tk-list > *:nth-child(1) { animation-delay: 40ms; }
.tk-list > *:nth-child(2) { animation-delay: 80ms; }
.tk-list > *:nth-child(3) { animation-delay: 120ms; }
.tk-list > *:nth-child(4) { animation-delay: 160ms; }
.tk-list > *:nth-child(5) { animation-delay: 200ms; }
/* …continúa el patrón o genera el delay por índice en Angular */

/* Apertura de modal: el sello "cae" con rebote */
@keyframes tk-stamp-in {
  0%   { opacity: 0; transform: scale(1.6) rotate(-8deg); }
  60%  { opacity: 1; transform: scale(0.95) rotate(2deg); }
  100% { transform: scale(1) rotate(0deg); }
}
.tk-modal { animation: tk-stamp-in var(--tk-dur-slow) var(--tk-ease-bounce) both; }
```

**Reglas de motion**

- Los hovers de botón/card combinan **skew + desplazamiento + cambio de sombra** (ver §8).
- En **zonas de lectura clínica** (detalle de una entrada médica, ficha del paciente) el movimiento se
  modera: el contenido aparece, pero no parpadea ni se desplaza mientras se lee.
- Salvaguarda de accesibilidad (opcional pero recomendada): respeta a quien la pida.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 8. Catálogo de componentes

Specs + snippets copiables. En Angular, lleva estos estilos a `styles.css` (globales) o al CSS del
componente; las clases `tk-*` son agnósticas del framework.

### 8.1 Botón

Tres variantes. Hover P5 = se inclina, se levanta y la sombra se desplaza.

```css
.tk-btn {
  font-family: var(--tk-font-display);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 1rem;
  padding: 0.6em 1.4em;
  border: var(--tk-border);
  cursor: pointer;
  transform: skewX(var(--tk-skew));
  box-shadow: var(--tk-shadow-hard);
  transition: transform var(--tk-dur-fast) var(--tk-ease-snap),
              box-shadow var(--tk-dur-fast) var(--tk-ease-snap);
}
.tk-btn > span { display: inline-block; transform: skewX(8deg); } /* texto recto */

.tk-btn:hover {
  transform: skewX(var(--tk-skew)) translate(-2px, -2px);
  box-shadow: 9px 9px 0 rgba(0, 0, 0, 0.45);
}
.tk-btn:active {
  transform: skewX(var(--tk-skew)) translate(3px, 3px);
  box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.4);
}

/* Variantes */
.tk-btn--primary   { background: var(--tk-amber-400); color: var(--tk-navy-900); }
.tk-btn--secondary { background: var(--tk-blue-600);  color: var(--tk-ink); }
.tk-btn--danger    { background: var(--tk-danger);    color: #fff; }
```

```html
<button class="tk-btn tk-btn--primary"><span>Guardar</span></button>
```

### 8.2 Card "ficha clínica"

Papel pautado, cabecera manuscrita, esquina diagonal recortada y borde de acento.

```css
.tk-card {
  position: relative;
  background-color: var(--tk-paper);
  background-image: repeating-linear-gradient(
    to bottom, transparent 0 31px, var(--tk-paper-line) 31px 32px);
  border: var(--tk-border);
  border-left: 6px solid var(--tk-amber-400);   /* lengüeta del bloc */
  box-shadow: var(--tk-shadow-hard);
  padding: 1.25rem 1.5rem;
  clip-path: var(--tk-clip-corner);              /* esquina recortada */
  color: var(--tk-graphite);
}
.tk-card__title {
  font-family: var(--tk-font-hand);
  font-size: 1.6rem;
  color: var(--tk-blue-600);
  transform: rotate(-1.5deg);
  margin-bottom: 0.5rem;
}
```

### 8.3 Input / campo de formulario

Subrayado tipo lápiz, label condensada, foco amarillo.

```css
.tk-field { display: flex; flex-direction: column; gap: 0.25rem; }
.tk-field label {
  font-family: var(--tk-font-display);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: var(--tk-fs-small);
  color: var(--tk-blue-600);
}
.tk-input {
  font-family: var(--tk-font-sans);
  font-size: var(--tk-fs-body);
  color: var(--tk-graphite);
  background: transparent;
  border: none;
  border-bottom: 2px solid var(--tk-paper-line);  /* "renglón" */
  padding: 0.4em 0.2em;
  transition: border-color var(--tk-dur-fast) var(--tk-ease-snap);
}
.tk-input:focus {
  outline: none;
  border-bottom-color: var(--tk-amber-400);       /* foco amarillo */
  border-bottom-width: 3px;
}
.tk-input--invalid { border-bottom-color: var(--tk-danger); }
```

### 8.4 Navegación / sidebar

Chrome marino, ítem activo con indicador diagonal amarillo.

```css
.tk-nav { background: var(--tk-navy-800); padding: 1rem 0; }
.tk-nav__item {
  display: flex; align-items: center; gap: 0.75rem;
  font-family: var(--tk-font-display);
  text-transform: uppercase; letter-spacing: 0.04em;
  color: var(--tk-ink-muted);
  padding: 0.75rem 1.5rem;
  border-left: 4px solid transparent;
  transition: color var(--tk-dur-fast), background var(--tk-dur-fast);
}
.tk-nav__item:hover { color: var(--tk-ink); background: var(--tk-navy-700); }
.tk-nav__item.is-active {
  color: var(--tk-amber-400);
  border-left-color: var(--tk-amber-400);
  background: linear-gradient(90deg, rgba(255,200,61,0.12), transparent);
}
```

### 8.5 Tabla / listado clínico

Filas tipo gráfica, zebra suave, mono para códigos, entrada escalonada (`.tk-list`, §7).

```css
.tk-table { width: 100%; border-collapse: collapse; background: var(--tk-paper); }
.tk-table thead th {
  font-family: var(--tk-font-display);
  text-transform: uppercase; letter-spacing: 0.05em;
  font-size: var(--tk-fs-small);
  text-align: left;
  background: var(--tk-navy-800); color: var(--tk-ink);
  padding: 0.6rem 1rem;
}
.tk-table tbody td {
  font-family: var(--tk-font-sans);
  color: var(--tk-graphite);
  padding: 0.6rem 1rem;
  border-bottom: 1px solid var(--tk-paper-line);
}
.tk-table tbody tr:nth-child(even) { background: rgba(185,210,232,0.18); }
.tk-table tbody tr:hover { background: rgba(255,200,61,0.16); }   /* hover amarillo */
.tk-table .tk-code { font-family: var(--tk-font-mono); }          /* CIE-10, nº id */
```

### 8.6 Badges de estado (sello)

Para rol (admin / recepcionista) y estado (activo / inactivo). Estética de sello (§5).

```css
.tk-badge {
  font-family: var(--tk-font-display);
  text-transform: uppercase; letter-spacing: 0.06em;
  font-size: var(--tk-fs-small);
  padding: 0.15em 0.6em;
  border: 2px solid currentColor;
  transform: skewX(var(--tk-skew));
}
.tk-badge > span { display: inline-block; transform: skewX(8deg); }
.tk-badge--admin  { color: var(--tk-amber-500); }
.tk-badge--recept { color: var(--tk-blue-600); }
.tk-badge--active   { color: var(--tk-ok); }
.tk-badge--inactive { color: var(--tk-ink-muted); }
```

### 8.7 Modal / diálogo

Entrada `tk-stamp-in` (§7), fondo difuminado azul.

```css
.tk-overlay {
  position: fixed; inset: 0;
  background: rgba(10,26,51,0.7);
  backdrop-filter: blur(3px);
  display: grid; place-items: center;
}
.tk-modal {
  background: var(--tk-paper);
  border: var(--tk-border);
  border-top: 6px solid var(--tk-amber-400);
  box-shadow: var(--tk-shadow-hard);
  clip-path: var(--tk-clip-corner);
  padding: 1.5rem 2rem;
  max-width: 32rem;
}
```

---

## 9. Aplicación por pantalla

Cómo aterrizan los motivos en las pantallas reales del sistema (ver `docs/functional_requirements.md`).

| Pantalla | Motivo Takemi/P5 | Notas |
|---|---|---|
| **Login** (RF-01) | Portapapeles/clipboard hero + silueta del doctor | El motivo más icónico de Takemi. Card de receta centrada sobre chrome marino; entrada con `tk-stamp-in`. |
| **Usuarios** (RF-08) | Listado `.tk-table` + búsqueda en vivo | Entrada escalonada (`.tk-list`); badges de rol y estado (§8.6); paginación a partir de 20 registros. |
| **Pacientes — búsqueda** (RF-14) | Resultados en vivo con stagger | Filtra mientras se escribe; hover amarillo de fila; nº de identificación en mono. |
| **Perfil de paciente** (RF-15) | Ficha de receta (`.tk-card`) | Datos personales + **edad calculada** como anotación a lápiz; accesos a historia médica y estadísticas como botones diagonales. |
| **Historia médica** (RF-18) | Entradas como **recetas apiladas** | Orden cronológico descendente; cada entrada es una `.tk-card`; cabecera con fecha manuscrita y diagnóstico legible; CIE-10 en mono. |
| **Crear/editar entrada** (RF-17) | Formulario "bloc de recetas" | Campos `.tk-field`; fecha por defecto hoy; botón primario amarillo "Registrar". |
| **Estadísticas** (RF-23–25) | Estética de **monitor clínico** | Gráficas en azul/cian sobre chrome; serie destacada y KPIs en amarillo; cifras grandes en mono. Solo rol admin. |

---

## 10. Do / Don't

**Do**

- Reservar el **amarillo** para acción, selección y foco — nada más.
- Mantener el skew canónico (`-8deg`) y contra-inclinar el texto interior.
- Usar la fuente manuscrita para fechas, firmas y cabeceras de ficha (toque humano de Takemi).
- Datos clínicos en `IBM Plex Sans`/`IBM Plex Mono`, alto contraste, generoso interlineado.
- Sombras planas con offset; bordes duros de 2px.

**Don't**

- ❌ Fuentes display o manuscritas para diagnósticos, tratamientos o párrafos.
- ❌ Amarillo como color de texto sobre papel claro (ilegible).
- ❌ Rojo como color de marca; resérvalo a acciones destructivas/alertas.
- ❌ `border-radius` suaves o sombras difusas tipo Material.
- ❌ Animación que se mueva o parpadee mientras el usuario lee contenido clínico.
- ❌ Inclinar bloques de texto largos.

---

## 11. Checklist rápido (antes de dar por buena una pantalla)

- [ ] ¿Hay dualidad clara chrome marino ↔ papel de receta?
- [ ] ¿El amarillo aparece **solo** en acción/selección/foco?
- [ ] ¿Los datos clínicos son legibles (fuente, contraste, sin deformar)?
- [ ] ¿Botones, sellos e indicadores comparten el skew `-8deg`?
- [ ] ¿Las listas entran con stagger y los modales con stamp-in?
- [ ] ¿Se respeta `prefers-reduced-motion`?
- [ ] ¿Códigos CIE-10 e identificaciones en mono?

---

## 12. Carga de fuentes (referencia de integración)

Cuando se implementen estos estilos, registra las fuentes en `apps/web/src/index.html` (dentro de
`<head>`) y los tokens en `apps/web/src/styles.css`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@500;600;700&family=Caveat:wght@500;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
  rel="stylesheet"
/>
```

> Nota: este documento es **solo de diseño**. Los snippets son la referencia para una fase posterior de
> implementación; aún no se ha modificado el CSS de la app.

---

## 13. Referencias

Investigación sobre la UI de _Persona 5 / Persona 5 Royal_ y la clínica de Takemi:

- Ridwan Khan — *The UI and UX of Persona 5*: <https://ridwankhan.com/the-ui-and-ux-of-persona-5-183180eb7cce>
- Game UI Database — *Persona 5 Royal*: <https://www.gameuidatabase.com/gameData.php?id=618>
- Megami Tensei Wiki — *Takemi Medical Clinic*: <https://megamitensei.fandom.com/wiki/Takemi_Medical_Clinic>
- Persona 5 UI (p5ui) — *Shop menus*: <https://p5ui.tumblr.com/post/158099557234/shop-menus>
- Jiaxin Wen — *The UI Design of Persona 5*: <https://jiaxinwen.wordpress.com/2017/04/27/the-ui-design-of-persona-5/>
