import { Component, inject, output, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { RegisterPatientGQL, Sex } from '../../../../../graphql/generated/graphql';
import type { PatientFieldsFragment } from '../../../../../graphql/generated/graphql';
import { CmModalComponent } from '../../../../components/modal/modal.component';
import { CmInputComponent } from '../../../../components/input/input.component';
import { CmButtonComponent } from '../../../../components/button/button.component';

@Component({
  selector: 'cm-register-patient-modal',
  standalone: true,
  imports: [CmModalComponent, CmInputComponent, CmButtonComponent],
  templateUrl: './register-patient-modal.component.html',
  styleUrl: './register-patient-modal.component.css',
})
export class RegisterPatientModalComponent {
  private readonly registerPatientGql = inject(RegisterPatientGQL);

  readonly registered = output<PatientFieldsFragment>();
  readonly close = output<void>();

  readonly name = signal('');
  readonly lastName = signal('');
  readonly idPrefix = signal<'V' | 'E'>('V');
  readonly idDigits = signal('');
  readonly birthDate = signal('');
  readonly sex = signal<Sex>('male');
  readonly phone = signal('');
  readonly address = signal('');
  readonly loading = signal(false);
  readonly error = signal('');

  get canSubmit(): boolean {
    return !!(this.name() && this.lastName() && this.idDigits() && this.birthDate() && this.phone());
  }

  onDigitsInput(field: 'idDigits' | 'phone', value: string): void {
    const digits = value.replace(/\D/g, '');
    if (field === 'idDigits') this.idDigits.set(digits);
    else this.phone.set(digits);
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.canSubmit) return;
    this.loading.set(true);
    this.error.set('');
    try {
      const result = await firstValueFrom(
        this.registerPatientGql.mutate({
          variables: {
            input: {
              name: this.name(),
              lastName: this.lastName(),
              idNumber: `${this.idPrefix()}-${this.idDigits()}`,
              birthDate: new Date(this.birthDate() + 'T12:00:00.000Z').toISOString(),
              sex: this.sex(),
              phone: this.phone(),
              address: this.address() || undefined,
            },
          },
        })
      );
      const patient = result.data?.registerPatient;
      if (!patient) throw new Error();
      this.registered.emit(patient as PatientFieldsFragment);
    } catch {
      this.error.set('No se pudo registrar el paciente. Verifica que el número de identificación no esté en uso.');
    } finally {
      this.loading.set(false);
    }
  }
}
