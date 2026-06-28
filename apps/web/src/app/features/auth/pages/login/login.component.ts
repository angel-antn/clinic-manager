import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
import { AuthLayoutComponent } from '../../components/auth-layout/auth-layout.component';
import { AuthCardComponent } from '../../components/auth-card/auth-card.component';
import { CmButtonComponent } from '../../../../components/button/button.component';
import { CmInputComponent } from '../../../../components/input/input.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, AuthLayoutComponent, AuthCardComponent, CmButtonComponent, CmInputComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);

  readonly email = signal('');
  readonly password = signal('');
  readonly error = signal('');
  readonly loading = signal(false);

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.email() || !this.password()) return;
    this.loading.set(true);
    this.error.set('');
    try {
      await this.auth.login(this.email(), this.password());
    } catch {
      this.error.set('Correo o contraseña incorrectos.');
    } finally {
      this.loading.set(false);
    }
  }
}
