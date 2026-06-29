import { Component, inject, input, OnChanges, output, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  UpdateMedicalEntryGQL,
  MedicalEntryFieldsFragment,
} from '../../../../../graphql/generated/graphql';
import { CmModalComponent } from '../../../../components/modal/modal.component';
import { CmButtonComponent } from '../../../../components/button/button.component';

@Component({
  selector: 'cm-edit-record-modal',
  standalone: true,
  imports: [CmModalComponent, CmButtonComponent],
  templateUrl: './edit-record-modal.component.html',
  styleUrl: './edit-record-modal.component.css',
})
export class EditRecordModalComponent implements OnChanges {
  private readonly updateMedicalEntryGql = inject(UpdateMedicalEntryGQL);

  readonly entry = input.required<MedicalEntryFieldsFragment>();
  readonly updated = output<MedicalEntryFieldsFragment>();
  readonly close = output<void>();

  readonly visitDate = signal('');
  readonly reason = signal('');
  readonly diagnosis = signal('');
  readonly icd10Code = signal('');
  readonly treatment = signal('');
  readonly notes = signal('');
  readonly loading = signal(false);
  readonly error = signal('');

  ngOnChanges(): void {
    const e = this.entry();
    this.visitDate.set(new Date(e.visitDate).toISOString().split('T')[0]);
    this.reason.set(e.reason);
    this.diagnosis.set(e.diagnosis);
    this.icd10Code.set(e.icd10Code ?? '');
    this.treatment.set(e.treatment);
    this.notes.set(e.notes ?? '');
    this.error.set('');
  }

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
        this.updateMedicalEntryGql.mutate({
          variables: {
            input: {
              id: this.entry().id,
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
      const entry = result.data?.updateMedicalEntry;
      if (!entry) throw new Error();
      this.updated.emit(entry as MedicalEntryFieldsFragment);
    } catch {
      this.error.set('No se pudo actualizar la entrada. Inténtalo de nuevo.');
    } finally {
      this.loading.set(false);
    }
  }
}
