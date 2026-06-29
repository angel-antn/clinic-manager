import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  DeletePatientGQL,
  GetPatientGQL,
  PatientFieldsFragment,
  Sex,
} from '../../../../../graphql/generated/graphql';
import { AuthService } from '../../../../services/auth.service';
import { CmButtonComponent } from '../../../../components/button/button.component';
import { CmBadgeComponent } from '../../../../components/badge/badge.component';
import { CmIconComponent } from '../../../../components/icon/icon.component';
import { CmConfirmModalComponent } from '../../../../components/confirm-modal/confirm-modal.component';
import { EditPatientModalComponent } from '../../components/edit-patient-modal/edit-patient-modal.component';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [
    RouterLink,
    CmButtonComponent,
    CmBadgeComponent,
    CmIconComponent,
    CmConfirmModalComponent,
    EditPatientModalComponent,
  ],
  templateUrl: './patient-detail.component.html',
  styleUrl: './patient-detail.component.css',
})
export class PatientDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly getPatientGql = inject(GetPatientGQL);
  private readonly deletePatientGql = inject(DeletePatientGQL);
  readonly auth = inject(AuthService);

  readonly patient = signal<PatientFieldsFragment | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly showEditModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly deleting = signal(false);
  readonly copiedField = signal<string | null>(null);

  get isAdmin(): boolean {
    return this.auth.user()?.role === 'admin';
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadPatient(id);
  }

  async loadPatient(id: string): Promise<void> {
    this.loading.set(true);
    try {
      const result = await firstValueFrom(
        this.getPatientGql.fetch({ variables: { id } })
      );
      this.patient.set((result.data?.patient ?? null) as PatientFieldsFragment | null);
    } catch {
      this.error.set('No se pudo cargar el paciente.');
    } finally {
      this.loading.set(false);
    }
  }

  onPatientUpdated(updated: PatientFieldsFragment): void {
    this.patient.set(updated);
    this.showEditModal.set(false);
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  get sexLabel(): string {
    const map: Record<Sex, string> = { male: 'Masculino', female: 'Femenino', other: 'Otro' };
    const p = this.patient();
    return p ? map[p.sex] : '';
  }

  get sexVariant(): 'blue' | 'red' | 'gray' {
    const map: Record<Sex, 'blue' | 'red' | 'gray'> = { male: 'blue', female: 'red', other: 'gray' };
    const p = this.patient();
    return p ? map[p.sex] : 'gray';
  }

  async confirmDelete(): Promise<void> {
    const p = this.patient();
    if (!p) return;
    this.deleting.set(true);
    try {
      await firstValueFrom(
        this.deletePatientGql.mutate({ variables: { id: p.id } })
      );
      this.router.navigate(['/patients']);
    } catch {
      this.deleting.set(false);
      this.showDeleteModal.set(false);
    }
  }

  async copyToClipboard(text: string, field: string): Promise<void> {
    await navigator.clipboard.writeText(text);
    this.copiedField.set(field);
    setTimeout(() => this.copiedField.set(null), 1500);
  }

  goBack(): void {
    this.router.navigate(['/patients']);
  }
}
