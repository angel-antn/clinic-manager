import { Component, inject, input, OnChanges, output, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { UpdatePatientGQL, Sex } from '../../../../../graphql/generated/graphql';
import type { PatientFieldsFragment } from '../../../../../graphql/generated/graphql';
import { CmModalComponent } from '../../../../components/modal/modal.component';
import { CmInputComponent } from '../../../../components/input/input.component';
import { CmButtonComponent } from '../../../../components/button/button.component';

@Component({
  selector: 'cm-edit-patient-modal',
  standalone: true,
  imports: [CmModalComponent, CmInputComponent, CmButtonComponent],
  templateUrl: './edit-patient-modal.component.html',
  styleUrl: './edit-patient-modal.component.css',
})
export class EditPatientModalComponent implements OnChanges {
  private readonly updatePatientGql = inject(UpdatePatientGQL);

  readonly patient = input.required<PatientFieldsFragment>();

  readonly updated = output<PatientFieldsFragment>();
  readonly close = output<void>();

  readonly name = signal('');
  readonly lastName = signal('');
  readonly birthDate = signal('');
  readonly sex = signal<Sex>('male');
  readonly phone = signal('');
  readonly address = signal('');
  readonly loading = signal(false);
  readonly error = signal('');

  ngOnChanges(): void {
    const p = this.patient();
    this.name.set(p.name);
    this.lastName.set(p.lastName);
    this.birthDate.set(new Date(p.birthDate).toISOString().split('T')[0]);
    this.sex.set(p.sex);
    this.phone.set(p.phone);
    this.address.set(p.address ?? '');
    this.error.set('');
  }

  onPhoneInput(value: string): void {
    this.phone.set(value.replace(/\D/g, ''));
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.name() || !this.lastName() || !this.birthDate() || !this.phone()) return;
    this.loading.set(true);
    this.error.set('');
    try {
      const result = await firstValueFrom(
        this.updatePatientGql.mutate({
          variables: {
            input: {
              id: this.patient().id,
              name: this.name(),
              lastName: this.lastName(),
              birthDate: new Date(this.birthDate() + 'T12:00:00.000Z').toISOString(),
              sex: this.sex(),
              phone: this.phone(),
              address: this.address() || undefined,
            },
          },
        })
      );
      const updated = result.data?.updatePatient;
      if (!updated) throw new Error();
      this.updated.emit(updated as PatientFieldsFragment);
      this.close.emit();
    } catch {
      this.error.set('No se pudo guardar los cambios. Intenta de nuevo.');
    } finally {
      this.loading.set(false);
    }
  }
}
