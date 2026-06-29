import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  GetMedicalEntriesGQL,
  GetPatientGQL,
  DeleteMedicalEntryGQL,
  MedicalEntryFieldsFragment,
  PatientFieldsFragment,
  MedicalEntriesFilterInput,
} from '../../../../../graphql/generated/graphql';
import { AuthService } from '../../../../services/auth.service';
import { CmButtonComponent } from '../../../../components/button/button.component';
import { CmIconComponent } from '../../../../components/icon/icon.component';
import { CmConfirmModalComponent } from '../../../../components/confirm-modal/confirm-modal.component';
import { RecordCardComponent } from '../../components/record-card/record-card.component';
import { RecordsFiltersComponent } from '../../components/records-filters/records-filters.component';
import { CreateRecordModalComponent } from '../../components/create-record-modal/create-record-modal.component';
import { EditRecordModalComponent } from '../../components/edit-record-modal/edit-record-modal.component';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-records-list',
  standalone: true,
  imports: [
    CmButtonComponent,
    CmIconComponent,
    CmConfirmModalComponent,
    RecordCardComponent,
    RecordsFiltersComponent,
    CreateRecordModalComponent,
    EditRecordModalComponent,
  ],
  templateUrl: './records-list.component.html',
  styleUrl: './records-list.component.css',
})
export class RecordsListComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly getMedicalEntriesGql = inject(GetMedicalEntriesGQL);
  private readonly getPatientGql = inject(GetPatientGQL);
  private readonly deleteMedicalEntryGql = inject(DeleteMedicalEntryGQL);
  readonly auth = inject(AuthService);

  patientId = '';
  readonly patient = signal<PatientFieldsFragment | null>(null);
  readonly entries = signal<MedicalEntryFieldsFragment[]>([]);
  readonly total = signal(0);
  readonly page = signal(1);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly showCreateModal = signal(false);
  readonly editTarget = signal<MedicalEntryFieldsFragment | null>(null);
  readonly deleteTarget = signal<MedicalEntryFieldsFragment | null>(null);
  readonly deleting = signal(false);

  private activeFilter: MedicalEntriesFilterInput = {};

  get isAdmin(): boolean {
    return this.auth.user()?.role === 'admin';
  }

  get totalPages(): number {
    return Math.ceil(this.total() / PAGE_SIZE);
  }

  get showPagination(): boolean {
    return this.total() > PAGE_SIZE;
  }

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id') ?? '';
    this.loadPatient();
    this.loadPage(1);
  }

  async loadPatient(): Promise<void> {
    if (!this.patientId) return;
    try {
      const result = await firstValueFrom(
        this.getPatientGql.fetch({ variables: { id: this.patientId } })
      );
      this.patient.set((result.data?.patient ?? null) as PatientFieldsFragment | null);
    } catch {
      // display-only; ignore errors
    }
  }

  async loadPage(page: number): Promise<void> {
    if (!this.patientId) return;
    this.loading.set(true);
    this.error.set('');
    this.page.set(page);
    try {
      const result = await firstValueFrom(
        this.getMedicalEntriesGql.fetch({
          variables: {
            patientId: this.patientId,
            filter: { ...this.activeFilter, page, limit: PAGE_SIZE },
          },
        })
      );
      const data = result.data?.medicalEntries;
      this.entries.set((data?.items ?? []) as MedicalEntryFieldsFragment[]);
      this.total.set(data?.total ?? 0);
    } catch {
      this.error.set('No se pudo cargar la historia médica.');
    } finally {
      this.loading.set(false);
    }
  }

  onFilterChange(filter: MedicalEntriesFilterInput): void {
    this.activeFilter = filter;
    this.loadPage(1);
  }

  onEntryCreated(entry: MedicalEntryFieldsFragment): void {
    this.showCreateModal.set(false);
    this.total.update((t) => t + 1);
    this.loadPage(1);
  }

  onEntryUpdated(updated: MedicalEntryFieldsFragment): void {
    this.entries.update((list) => list.map((e) => (e.id === updated.id ? updated : e)));
    this.editTarget.set(null);
  }

  async confirmDelete(): Promise<void> {
    const entry = this.deleteTarget();
    if (!entry) return;
    this.deleting.set(true);
    try {
      await firstValueFrom(
        this.deleteMedicalEntryGql.mutate({ variables: { id: entry.id } })
      );
      this.entries.update((list) => list.filter((e) => e.id !== entry.id));
      this.total.update((t) => t - 1);
      this.deleteTarget.set(null);
      if (this.entries().length === 0 && this.page() > 1) {
        this.loadPage(this.page() - 1);
      }
    } catch {
      // silently ignore
    } finally {
      this.deleting.set(false);
    }
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  goBack(): void {
    this.router.navigate(['/patients', this.patientId]);
  }
}
