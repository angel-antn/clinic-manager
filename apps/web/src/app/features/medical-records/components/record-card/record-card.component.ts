import { Component, input, output } from '@angular/core';
import { MedicalEntryFieldsFragment } from '../../../../../graphql/generated/graphql';
import { CmIconComponent } from '../../../../components/icon/icon.component';

@Component({
  selector: 'cm-record-card',
  standalone: true,
  imports: [CmIconComponent],
  templateUrl: './record-card.component.html',
  styleUrl: './record-card.component.css',
})
export class RecordCardComponent {
  readonly entry = input.required<MedicalEntryFieldsFragment>();
  readonly isAdmin = input(false);
  readonly edit = output<void>();
  readonly delete = output<void>();

  formatVisitDate(iso: string): string {
    const s = new Date(iso).toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  formatCreatedAt(iso: string): string {
    return new Date(iso).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
}
