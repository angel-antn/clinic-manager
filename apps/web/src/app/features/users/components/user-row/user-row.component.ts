import { Component, input, output } from '@angular/core';
import { UserFieldsFragment } from '../../../../../graphql/generated/graphql';
import { CmBadgeComponent } from '../../../../components/badge/badge.component';
import { CmButtonComponent } from '../../../../components/button/button.component';
import { CmIconComponent } from '../../../../components/icon/icon.component';

@Component({
  selector: '[cm-user-row]',
  standalone: true,
  imports: [CmBadgeComponent, CmButtonComponent, CmIconComponent],
  templateUrl: './user-row.component.html',
  styleUrl: './user-row.component.css',
})
export class UserRowComponent {
  readonly user = input.required<UserFieldsFragment>();
  readonly isSelf = input(false);

  readonly edit = output<UserFieldsFragment>();
  readonly toggleActive = output<UserFieldsFragment>();

  get roleLabel(): string {
    return this.user().role === 'admin' ? 'Admin' : 'Recepcionista';
  }

  get roleVariant(): 'blue' | 'gray' {
    return this.user().role === 'admin' ? 'blue' : 'gray';
  }
}
