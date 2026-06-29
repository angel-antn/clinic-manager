import { Component, input, output } from '@angular/core';
import { UserFieldsFragment } from '../../../../../graphql/generated/graphql';
import { UserRowComponent } from '../user-row/user-row.component';

@Component({
  selector: 'cm-users-table',
  standalone: true,
  imports: [UserRowComponent],
  templateUrl: './users-table.component.html',
  styleUrl: './users-table.component.css',
})
export class UsersTableComponent {
  readonly users = input.required<UserFieldsFragment[]>();
  readonly currentUserId = input('');

  readonly edit = output<UserFieldsFragment>();
  readonly toggleActive = output<UserFieldsFragment>();
}
