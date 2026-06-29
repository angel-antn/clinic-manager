import { Component, input, output } from '@angular/core';
import type { PatientFieldsFragment } from '../../../../../graphql/generated/graphql';
import { PatientRowComponent } from '../patient-row/patient-row.component';

@Component({
  selector: 'cm-patients-table',
  standalone: true,
  imports: [PatientRowComponent],
  templateUrl: './patients-table.component.html',
  styleUrl: './patients-table.component.css',
})
export class PatientsTableComponent {
  readonly patients = input.required<PatientFieldsFragment[]>();
  readonly edit = output<PatientFieldsFragment>();
  readonly delete = output<PatientFieldsFragment>();
}
