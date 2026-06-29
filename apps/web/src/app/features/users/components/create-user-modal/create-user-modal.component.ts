import { Component, inject, output, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CreateUserGQL, Role, UserFieldsFragment } from '../../../../../graphql/generated/graphql';
import { CmModalComponent } from '../../../../components/modal/modal.component';
import { CmInputComponent } from '../../../../components/input/input.component';
import { CmButtonComponent } from '../../../../components/button/button.component';
import { CmIconComponent } from '../../../../components/icon/icon.component';

type Phase = 'form' | 'password-reveal';

@Component({
  selector: 'cm-create-user-modal',
  standalone: true,
  imports: [CmModalComponent, CmInputComponent, CmButtonComponent, CmIconComponent],
  templateUrl: './create-user-modal.component.html',
  styleUrl: './create-user-modal.component.css',
})
export class CreateUserModalComponent {
  private readonly createUserGql = inject(CreateUserGQL);

  readonly created = output<UserFieldsFragment>();
  readonly close = output<void>();

  readonly phase = signal<Phase>('form');
  readonly name = signal('');
  readonly lastName = signal('');
  readonly email = signal('');
  readonly role = signal<Role>('receptionist');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly tempPassword = signal('');
  readonly copied = signal(false);

  get modalTitle(): string {
    return this.phase() === 'form' ? 'Nuevo usuario' : 'Usuario creado';
  }

  get modalDescription(): string {
    return this.phase() === 'form'
      ? 'Se generará una contraseña temporal que deberás entregar al usuario.'
      : 'Copia la contraseña temporal ahora — no podrás verla de nuevo.';
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.name() || !this.lastName() || !this.email()) return;
    this.loading.set(true);
    this.error.set('');
    try {
      const result = await firstValueFrom(
        this.createUserGql.mutate({
          variables: {
            input: {
              name: this.name(),
              lastName: this.lastName(),
              email: this.email(),
              role: this.role(),
            },
          },
        })
      );
      const payload = result.data?.createUser;
      if (!payload) throw new Error();
      this.tempPassword.set(payload.temporaryPassword);
      this.created.emit(payload.user);
      this.phase.set('password-reveal');
    } catch {
      this.error.set('No se pudo crear el usuario. Verifica que el correo no esté en uso.');
    } finally {
      this.loading.set(false);
    }
  }

  async copyPassword(): Promise<void> {
    await navigator.clipboard.writeText(this.tempPassword());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  onClose(): void {
    this.close.emit();
  }
}
