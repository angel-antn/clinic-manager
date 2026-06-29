import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  GetGlobalVisitStatsGQL,
  GetGlobalVisitStatsQuery,
  Granularity,
  DateRangeInput,
} from '../../../../../graphql/generated/graphql';
import { KpiCardComponent } from '../../components/kpi-card/kpi-card.component';
import { BarChartComponent, BarDatum } from '../../components/bar-chart/bar-chart.component';
import { StatsFiltersComponent } from '../../components/stats-filters/stats-filters.component';
import { CmIconComponent } from '../../../../components/icon/icon.component';

@Component({
  selector: 'app-global-stats',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, KpiCardComponent, BarChartComponent, StatsFiltersComponent, CmIconComponent],
  templateUrl: './global-stats.component.html',
  styleUrl: './global-stats.component.css',
})
export class GlobalStatsComponent implements OnInit {
  private readonly getGlobalVisitStatsGql = inject(GetGlobalVisitStatsGQL);

  readonly stats = signal<GetGlobalVisitStatsQuery['globalVisitStats'] | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly granularity = signal<Granularity>('month');

  readonly granularities: { value: Granularity; label: string }[] = [
    { value: 'day', label: 'Día' },
    { value: 'week', label: 'Semana' },
    { value: 'month', label: 'Mes' },
  ];

  readonly initialFrom: string;
  readonly initialTo: string;
  private activeRange: DateRangeInput;

  constructor() {
    const now = new Date();
    this.initialFrom = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split('T')[0];
    this.initialTo = now.toISOString().split('T')[0];
    this.activeRange = {
      dateFrom: new Date(this.initialFrom + 'T00:00:00.000Z').toISOString(),
      dateTo: new Date(this.initialTo + 'T23:59:59.999Z').toISOString(),
    };
  }

  readonly periodBars = computed<BarDatum[]>(() =>
    (this.stats()?.periods ?? []).map(p => ({
      label: this.formatPeriodLabel(p.period),
      value: p.count,
    }))
  );

  formatPeriodLabel(period: string): string {
    if (/^\d{4}-\d{2}$/.test(period)) {
      const [year, month] = period.split('-');
      return new Date(+year, +month - 1, 1).toLocaleDateString('es-ES', { month: 'short', year: '2-digit' });
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(period)) {
      const d = new Date(period + 'T12:00:00Z');
      return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    }
    if (/^\d{4}-W\d{2}$/.test(period)) {
      return period.replace(/^\d{4}-/, '');
    }
    return period;
  }

  formatPeakPeriod(period: string | null | undefined): string {
    if (!period) return '—';
    return this.formatPeriodLabel(period);
  }

  ngOnInit(): void {
    this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      const vars = Object.keys(this.activeRange).length
        ? { granularity: this.granularity(), dateRange: this.activeRange }
        : { granularity: this.granularity() };
      const result = await firstValueFrom(
        this.getGlobalVisitStatsGql.fetch({ variables: vars })
      );
      this.stats.set(result.data?.globalVisitStats ?? null);
    } catch {
      this.error.set('No se pudieron cargar las estadísticas globales.');
    } finally {
      this.loading.set(false);
    }
  }

  setGranularity(g: Granularity): void {
    this.granularity.set(g);
    this.load();
  }

  onFilterChange(range: DateRangeInput): void {
    this.activeRange = range;
    this.load();
  }
}
