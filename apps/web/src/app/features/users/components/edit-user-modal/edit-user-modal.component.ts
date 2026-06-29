import { Component, inject, input, OnChanges, output, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Role, UpdateUserGQL, UserFieldsFragment } from '../../../../../graphql/generated/graphql';
import { CmModalComponent } from '../../../../components/modal/modal.component';
import { CmInputComponent } from '../../../../components/input/input.component';
import { CmButtonComponent } from '../../../../components/button/button.component';

@Component({
  selector: 'cm-edit-user-modal',
  standalone: true,
  imports: [CmModalComponent, CmInputComponent, CmButtonComponent],
  templateUrl: './edit-user-modal.component.html',
  styleUrl: './edit-user-modal.component.css',
})
export class EditUserModalComponent implements OnChanges {
  private readonly updateUserGql = inject(UpdateUserGQL);

  readonly user = input.required<UserFieldsFragment>();

  readonly updated = output<UserFieldsFragment>();
  readonly close = output<void>();

  readonly name = signal('');
  readonly lastName = signal('');
  readonly role = signal<Role>('receptionist');
  readonly loading = signal(false);
  readonly error = signal('');

  ngOnChanges(): void {
    const u = this.user();
    this.name.set(u.name);
    this.lastName.set(u.lastName);
    this.role.set(u.role);
    this.error.set('');
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.name() || !this.lastName()) return;
    this.loading.set(true);
    this.error.set('');
    try {
      const result = await firstValueFrom(
        this.updateUserGql.mutate({
          variables: {
            input: {
              id: this.user().id,
              name: this.name(),
              lastName: this.lastName(),
              role: this.role(),
            },
          },
        })
      );
      const updated = result.data?.updateUser;
      if (!updated) throw new Error();
      this.updated.emit(updated);
      this.close.emit();
    } catch {
      this.error.set('No se pudo guardar los cambios. Intenta de nuevo.');
    } finally {
      this.loading.set(false);
    }
  }
}
