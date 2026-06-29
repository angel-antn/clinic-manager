import { Component, computed, inject, input, output, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { RequestPasswordOtpGQL, ResetPasswordWithOtpGQL } from '../../../../../graphql/generated/graphql';
import { CmButtonComponent } from '../../../../components/button/button.component';
import { CmInputComponent } from '../../../../components/input/input.component';

type Step = 'idle' | 'requested' | 'success';

@Component({
  selector: 'cm-otp-change-password',
  standalone: true,
  imports: [CmButtonComponent, CmInputComponent],
  templateUrl: './otp-change-password.component.html',
  styleUrl: './otp-change-password.component.css',
})
export class OtpChangePasswordComponent {
  private readonly requestOtpGql = inject(RequestPasswordOtpGQL);
  private readonly resetPasswordGql = inject(ResetPasswordWithOtpGQL);

  readonly prefillEmail = input('');
  readonly done = output<void>();

  readonly step = signal<Step>('idle');
  readonly emailInput = signal('');
  readonly otp = signal('');
  readonly newPassword = signal('');
  readonly loading = signal(false);
  readonly error = signal('');

  readonly effectiveEmail = computed(() => this.prefillEmail() || this.emailInput());

  async onRequestOtp(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.effectiveEmail()) return;
    this.loading.set(true);
    this.error.set('');
    try {
      await firstValueFrom(
        this.requestOtpGql.mutate({ variables: { input: { email: this.effectiveEmail() } } })
      );
      this.step.set('requested');
    } catch {
      this.error.set('No se pudo enviar el código. Intenta de nuevo.');
    } finally {
      this.loading.set(false);
    }
  }

  async onResetPassword(event: Event): Promise<void> {
    event.preventDefault();
    if (this.newPassword().length < 8) {
      this.error.set('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    try {
      await firstValueFrom(
        this.resetPasswordGql.mutate({
          variables: {
            input: {
              email: this.effectiveEmail(),
              otp: this.otp(),
              newPassword: this.newPassword(),
            },
          },
        })
      );
      this.step.set('success');
      this.done.emit();
    } catch {
      this.error.set('Código incorrecto o expirado. Solicita uno nuevo.');
    } finally {
      this.loading.set(false);
    }
  }

  resend(): void {
    this.step.set('idle');
    this.otp.set('');
    this.newPassword.set('');
    this.error.set('');
  }
}
