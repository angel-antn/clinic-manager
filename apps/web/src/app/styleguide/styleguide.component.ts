import { Component, signal } from '@angular/core';

/**
 * Showcase del sistema de diseño "Clínica de Takemi".
 * Sirve como prueba visual de docs/design_guide.md: dualidad chrome/papel,
 * paleta azul + acento amarillo, tipografía, componentes y motion.
 */
@Component({
  selector: 'app-styleguide',
  standalone: true,
  template: `
    <div class="sg-shell">
      <!-- Sidebar (chrome marino) -->
      <aside class="tk-nav sg-sidebar">
        <div class="sg-brand">
          <span class="sg-brand__mark">✚</span>
          <span class="sg-brand__name">Clínica Takemi</span>
        </div>
        <nav>
          <div class="tk-nav__item is-active">🧬 <span>Pacientes</span></div>
          <div class="tk-nav__item">⌬ <span>Usuarios</span></div>
          <div class="tk-nav__item">📈 <span>Estadísticas</span></div>
          <div class="tk-nav__item">⚙ <span>Perfil</span></div>
        </nav>
      </aside>

      <!-- Contenido -->
      <main class="sg-main">
        <header class="sg-header">
          <h1 class="tk-title">Historias Médicas</h1>
          <p class="tk-hand">— guía de diseño viva, al estilo de Takemi</p>
        </header>

        <!-- Tipografía y sellos -->
        <section class="sg-section">
          <h2 class="sg-h2">Tipografía &amp; sellos</h2>
          <div class="sg-row">
            <span class="tk-stamp">Confidencial</span>
            <span class="tk-stamp">Registrado</span>
            <span class="tk-code">ICD-10 · J06.9</span>
          </div>
        </section>

        <!-- Botones -->
        <section class="sg-section">
          <h2 class="sg-h2">Botones</h2>
          <div class="sg-row">
            <button class="tk-btn tk-btn--primary"><span>Guardar</span></button>
            <button class="tk-btn tk-btn--secondary"><span>Cancelar</span></button>
            <button class="tk-btn tk-btn--danger"><span>Eliminar</span></button>
          </div>
        </section>

        <!-- Badges -->
        <section class="sg-section">
          <h2 class="sg-h2">Estados</h2>
          <div class="sg-row">
            <span class="tk-badge tk-badge--admin"><span>Admin</span></span>
            <span class="tk-badge tk-badge--recept"><span>Recepción</span></span>
            <span class="tk-badge tk-badge--active"><span>Activo</span></span>
            <span class="tk-badge tk-badge--inactive"><span>Inactivo</span></span>
          </div>
        </section>

        <!-- Card ficha + formulario -->
        <section class="sg-section sg-grid-2">
          <article class="tk-card tk-cut">
            <h3 class="tk-card__title">Ficha del paciente</h3>
            <p class="tk-data"><strong>Nombre:</strong> Akira Kurusu</p>
            <p class="tk-data">
              <strong>Identificación:</strong> <span class="tk-code">DNI-04XX1582</span>
            </p>
            <p class="tk-data"><strong>Edad:</strong> <span class="tk-hand">17 años</span></p>
            <p class="tk-data"><strong>Sexo:</strong> Masculino</p>
          </article>

          <article class="tk-card">
            <h3 class="tk-card__title">Nueva entrada clínica</h3>
            <div class="sg-form">
              <div class="tk-field">
                <label>Motivo de consulta</label>
                <input class="tk-input" value="Dolor de cabeza persistente" />
              </div>
              <div class="tk-field">
                <label>Diagnóstico (CIE-10)</label>
                <input class="tk-input tk-code" value="G43.9 · Migraña" />
              </div>
              <button class="tk-btn tk-btn--primary" (click)="showModal.set(true)">
                <span>Registrar</span>
              </button>
            </div>
          </article>
        </section>

        <!-- Tabla / listado con stagger -->
        <section class="sg-section">
          <h2 class="sg-h2">Historia médica (orden cronológico)</h2>
          <table class="tk-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Motivo</th>
                <th>Diagnóstico</th>
                <th>CIE-10</th>
                <th>Médico</th>
              </tr>
            </thead>
            <tbody class="tk-list">
              @for (e of entries; track e.code) {
                <tr>
                  <td class="tk-code">{{ e.date }}</td>
                  <td>{{ e.reason }}</td>
                  <td>{{ e.dx }}</td>
                  <td class="tk-code">{{ e.code }}</td>
                  <td>{{ e.doctor }}</td>
                </tr>
              }
            </tbody>
          </table>
        </section>
      </main>
    </div>

    <!-- Modal (stamp-in) -->
    @if (showModal()) {
      <div class="tk-overlay" (click)="showModal.set(false)">
        <div class="tk-modal" (click)="$event.stopPropagation()">
          <h3 class="tk-card__title">Entrada registrada</h3>
          <p class="tk-data">La consulta se ha añadido a la historia médica del paciente.</p>
          <div class="sg-row" style="margin-top:1rem">
            <button class="tk-btn tk-btn--primary" (click)="showModal.set(false)">
              <span>Entendido</span>
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .sg-shell {
        display: grid;
        grid-template-columns: 240px 1fr;
        min-height: 100vh;
      }
      .sg-sidebar {
        border-right: 2px solid var(--tk-navy-900);
      }
      .sg-brand {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0 1.5rem 1rem;
        margin-bottom: 0.5rem;
        border-bottom: 2px solid var(--tk-navy-700);
      }
      .sg-brand__mark {
        color: var(--tk-amber-400);
        font-size: 1.5rem;
      }
      .sg-brand__name {
        font-family: var(--tk-font-display);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        font-weight: 700;
      }
      .sg-main {
        padding: 2rem 2.5rem;
      }
      .sg-header {
        margin-bottom: 2rem;
      }
      .sg-section {
        margin-bottom: 2.25rem;
      }
      .sg-h2 {
        font-family: var(--tk-font-display);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--tk-cyan-400);
        font-size: var(--tk-fs-h2);
        margin-bottom: 0.85rem;
      }
      .sg-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1rem;
      }
      .sg-grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1.5rem;
      }
      .sg-form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        margin-top: 0.5rem;
      }
      .sg-form .tk-btn {
        align-self: flex-start;
      }
      @media (max-width: 800px) {
        .sg-shell {
          grid-template-columns: 1fr;
        }
        .sg-grid-2 {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class StyleguideComponent {
  readonly showModal = signal(false);

  readonly entries = [
    { date: '2026-06-20', reason: 'Control rutinario', dx: 'Sano', code: 'Z00.0', doctor: 'Dra. Takemi' },
    { date: '2026-05-11', reason: 'Tos persistente', dx: 'Bronquitis aguda', code: 'J20.9', doctor: 'Dra. Takemi' },
    { date: '2026-03-02', reason: 'Dolor de cabeza', dx: 'Migraña', code: 'G43.9', doctor: 'Dra. Takemi' },
    { date: '2026-01-18', reason: 'Fiebre', dx: 'Infección viral', code: 'J06.9', doctor: 'Dra. Takemi' },
    { date: '2025-12-04', reason: 'Revisión anual', dx: 'Sano', code: 'Z00.0', doctor: 'Dra. Takemi' },
  ];
}
