import { Component, inject, input, output } from '@angular/core';
import { Router } from '@angular/router';
import { Sex } from '../../../../../graphql/generated/graphql';
import type { PatientFieldsFragment } from '../../../../../graphql/generated/graphql';
import { CmBadgeComponent } from '../../../../components/badge/badge.component';
import { CmButtonComponent } from '../../../../components/button/button.component';
import { CmIconComponent } from '../../../../components/icon/icon.component';

@Component({
  selector: '[cm-patient-row]',
  standalone: true,
  imports: [CmBadgeComponent, CmButtonComponent, CmIconComponent],
  templateUrl: './patient-row.component.html',
  styleUrl: './patient-row.component.css',
  host: { '(click)': 'navigate()' },
})
export class PatientRowComponent {
  private readonly router = inject(Router);

  readonly patient = input.required<PatientFieldsFragment>();
  readonly edit = output<PatientFieldsFragment>();
  readonly delete = output<PatientFieldsFragment>();

  get sexLabel(): string {
    const map: Record<Sex, string> = { male: 'Masculino', female: 'Femenino', other: 'Otro' };
    return map[this.patient().sex];
  }

  get sexVariant(): 'blue' | 'red' | 'gray' {
    const map: Record<Sex, 'blue' | 'red' | 'gray'> = { male: 'blue', female: 'red', other: 'gray' };
    return map[this.patient().sex];
  }

  navigate(): void {
    this.router.navigate(['/patients', this.patient().id]);
  }
}
