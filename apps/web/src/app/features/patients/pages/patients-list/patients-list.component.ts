import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Subject, Subscription, firstValueFrom, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import {
  DeletePatientGQL,
  GetPatientsGQL,
  PatientFieldsFragment,
} from '../../../../../graphql/generated/graphql';
import { CmButtonComponent } from '../../../../components/button/button.component';
import { CmInputComponent } from '../../../../components/input/input.component';
import { CmIconComponent } from '../../../../components/icon/icon.component';
import { CmConfirmModalComponent } from '../../../../components/confirm-modal/confirm-modal.component';
import { PatientsTableComponent } from '../../components/patients-table/patients-table.component';
import { RegisterPatientModalComponent } from '../../components/register-patient-modal/register-patient-modal.component';
import { EditPatientModalComponent } from '../../components/edit-patient-modal/edit-patient-modal.component';

@Component({
  selector: 'app-patients-list',
  standalone: true,
  imports: [
    CmButtonComponent,
    CmInputComponent,
    CmIconComponent,
    CmConfirmModalComponent,
    PatientsTableComponent,
    RegisterPatientModalComponent,
    EditPatientModalComponent,
  ],
  templateUrl: './patients-list.component.html',
  styleUrl: './patients-list.component.css',
})
export class PatientsListComponent implements OnInit, OnDestroy {
  private readonly getPatientsGql = inject(GetPatientsGQL);
  private readonly deletePatientGql = inject(DeletePatientGQL);

  readonly search = signal('');
  readonly patients = signal<PatientFieldsFragment[]>([]);
  readonly loading = signal(false);
  readonly loadError = signal('');
  readonly showRegisterModal = signal(false);
  readonly editTarget = signal<PatientFieldsFragment | null>(null);
  readonly deleteTarget = signal<PatientFieldsFragment | null>(null);
  readonly deleting = signal(false);

  private readonly search$ = new Subject<string>();
  private sub?: Subscription;

  ngOnInit(): void {
    this.sub = this.search$
      .pipe(
        debounceTime(350),
        distinctUntilChanged(),
        switchMap((search) => {
          this.loading.set(true);
          return this.getPatientsGql.fetch({
            variables: { search: search || undefined },
          }).pipe(
            catchError((err) => {
              console.error('[patients] search error:', err);
              this.loadError.set('No se pudo cargar la lista de pacientes.');
              this.loading.set(false);
              return of(null);
            })
          );
        })
      )
      .subscribe((result) => {
        if (!result) return;
        this.patients.set((result.data?.patients ?? []) as PatientFieldsFragment[]);
        this.loading.set(false);
      });

    this.loadPatients();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  onSearchChange(value: string): void {
    this.search.set(value);
    this.search$.next(value);
  }

  async loadPatients(): Promise<void> {
    this.loading.set(true);
    this.loadError.set('');
    try {
      const result = await firstValueFrom(
        this.getPatientsGql.fetch({
          variables: { search: this.search() || undefined },
        })
      );
      this.patients.set((result.data?.patients ?? []) as PatientFieldsFragment[]);
    } catch (err) {
      console.error('[patients] loadPatients error:', err);
      this.loadError.set('No se pudo cargar la lista de pacientes.');
    } finally {
      this.loading.set(false);
    }
  }

  onPatientRegistered(patient: PatientFieldsFragment): void {
    this.patients.update((list) => [patient, ...list]);
    this.showRegisterModal.set(false);
  }

  onDeletePatient(patient: PatientFieldsFragment): void {
    this.deleteTarget.set(patient);
  }

  async confirmDeletePatient(): Promise<void> {
    const patient = this.deleteTarget();
    if (!patient) return;
    this.deleting.set(true);
    try {
      await firstValueFrom(
        this.deletePatientGql.mutate({ variables: { id: patient.id } })
      );
      this.patients.update((list) => list.filter((p) => p.id !== patient.id));
      this.deleteTarget.set(null);
    } catch {
      // silently ignore
    } finally {
      this.deleting.set(false);
    }
  }

  onPatientUpdated(updated: PatientFieldsFragment): void {
    this.patients.update((list) => list.map((p) => (p.id === updated.id ? updated : p)));
    this.editTarget.set(null);
  }
}
