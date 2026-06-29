import { Component, inject, input, output, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  CreateMedicalEntryGQL,
  MedicalEntryFieldsFragment,
} from '../../../../../graphql/generated/graphql';
import { CmModalComponent } from '../../../../components/modal/modal.component';
import { CmButtonComponent } from '../../../../components/button/button.component';

@Component({
  selector: 'cm-create-record-modal',
  standalone: true,
  imports: [CmModalComponent, CmButtonComponent],
  templateUrl: './create-record-modal.component.html',
  styleUrl: './create-record-modal.component.css',
})
export class CreateRecordModalComponent {
  private readonly createMedicalEntryGql = inject(CreateMedicalEntryGQL);

  readonly patientId = input.required<string>();
  readonly created = output<MedicalEntryFieldsFragment>();
  readonly close = output<void>();

  readonly visitDate = signal(new Date().toISOString().split('T')[0]);
  readonly reason = signal('');
  readonly diagnosis = signal('');
  readonly icd10Code = signal('');
  readonly treatment = signal('');
  readonly notes = signal('');
  readonly loading = signal(false);
  readonly error = signal('');

  get canSubmit(): boolean {
    return !!(this.reason() && this.diagnosis() && this.treatment());
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.canSubmit) return;
    this.loading.set(true);
    this.error.set('');
    try {
      const result = await firstValueFrom(
        this.createMedicalEntryGql.mutate({
          variables: {
            input: {
              patientId: this.patientId(),
              visitDate: new Date(this.visitDate() + 'T12:00:00.000Z').toISOString(),
              reason: this.reason(),
              diagnosis: this.diagnosis(),
              icd10Code: this.icd10Code() || undefined,
              treatment: this.treatment(),
              notes: this.notes() || undefined,
            },
          },
        })
      );
      const entry = result.data?.createMedicalEntry;
      if (!entry) throw new Error();
      this.created.emit(entry as MedicalEntryFieldsFragment);
    } catch {
      this.error.set('No se pudo registrar la entrada. Inténtalo de nuevo.');
    } finally {
      this.loading.set(false);
    }
  }
}
