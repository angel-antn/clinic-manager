import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  GetFrequentDiagnosesGQL,
  GetFrequentDiagnosesQuery,
  DateRangeInput,
} from '../../../../../graphql/generated/graphql';
import { StatsFiltersComponent } from '../../components/stats-filters/stats-filters.component';
import { CmIconComponent } from '../../../../components/icon/icon.component';

@Component({
  selector: 'app-diagnoses-stats',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, StatsFiltersComponent, CmIconComponent],
  templateUrl: './diagnoses-stats.component.html',
  styleUrl: './diagnoses-stats.component.css',
})
export class DiagnosesStatsComponent implements OnInit {
  private readonly getFrequentDiagnosesGql = inject(GetFrequentDiagnosesGQL);

  readonly items = signal<GetFrequentDiagnosesQuery['frequentDiagnoses']>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  private activeRange: DateRangeInput = {};

  ngOnInit(): void {
    this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      const vars = Object.keys(this.activeRange).length
        ? { dateRange: this.activeRange }
        : {};
      const result = await firstValueFrom(
        this.getFrequentDiagnosesGql.fetch({ variables: vars })
      );
      this.items.set(result.data?.frequentDiagnoses ?? []);
    } catch {
      this.error.set('No se pudieron cargar los diagnósticos.');
    } finally {
      this.loading.set(false);
    }
  }

  onFilterChange(range: DateRangeInput): void {
    this.activeRange = range;
    this.load();
  }
}
