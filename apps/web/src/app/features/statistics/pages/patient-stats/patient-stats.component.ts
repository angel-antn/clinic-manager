import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  GetPatientGQL,
  GetPatientVisitStatsGQL,
  GetFrequentDiagnosesGQL,
  GetPatientVisitStatsQuery,
  GetFrequentDiagnosesQuery,
  PatientFieldsFragment,
} from '../../../../../graphql/generated/graphql';
import { KpiCardComponent } from '../../components/kpi-card/kpi-card.component';
import { BarChartComponent, BarDatum } from '../../components/bar-chart/bar-chart.component';
import { CmIconComponent } from '../../../../components/icon/icon.component';

type Tab = 'visits' | 'diagnoses';

@Component({
  selector: 'app-patient-stats',
  standalone: true,
  imports: [KpiCardComponent, BarChartComponent, CmIconComponent],
  templateUrl: './patient-stats.component.html',
  styleUrl: './patient-stats.component.css',
})
export class PatientStatsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly getPatientGql = inject(GetPatientGQL);
  private readonly getPatientVisitStatsGql = inject(GetPatientVisitStatsGQL);
  private readonly getFrequentDiagnosesGql = inject(GetFrequentDiagnosesGQL);

  readonly patient = signal<PatientFieldsFragment | null>(null);
  readonly stats = signal<GetPatientVisitStatsQuery['patientVisitStats'] | null>(null);
  readonly diagnoses = signal<GetFrequentDiagnosesQuery['frequentDiagnoses']>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly activeTab = signal<Tab>('visits');

  private patientId = '';

  readonly monthlyBars = computed<BarDatum[]>(() =>
    (this.stats()?.last12Months ?? []).map(m => ({
      label: this.shortMonth(m.month),
      value: m.count,
    }))
  );

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id') ?? '';
    this.load();
  }

  async load(): Promise<void> {
    if (!this.patientId) return;
    this.loading.set(true);
    try {
      const [patientRes, statsRes, diagRes] = await Promise.all([
        firstValueFrom(this.getPatientGql.fetch({ variables: { id: this.patientId } })),
        firstValueFrom(this.getPatientVisitStatsGql.fetch({ variables: { patientId: this.patientId } })),
        firstValueFrom(this.getFrequentDiagnosesGql.fetch({ variables: { patientId: this.patientId } })),
      ]);
      this.patient.set((patientRes.data?.patient ?? null) as PatientFieldsFragment | null);
      this.stats.set(statsRes.data?.patientVisitStats ?? null);
      this.diagnoses.set(diagRes.data?.frequentDiagnoses ?? []);
    } catch {
      this.error.set('No se pudieron cargar las estadísticas.');
    } finally {
      this.loading.set(false);
    }
  }

  formatAvg(n: number): string {
    return parseFloat(n.toFixed(2)).toString();
  }

  formatDate(iso: string | null | undefined): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  private shortMonth(yearMonth: string): string {
    const [year, month] = yearMonth.split('-');
    const date = new Date(+year, +month - 1, 1);
    return date.toLocaleDateString('es-ES', { month: 'short' });
  }

  goBack(): void {
    this.router.navigate(['/patients', this.patientId]);
  }
}
