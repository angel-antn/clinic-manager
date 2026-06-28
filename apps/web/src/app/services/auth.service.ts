import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { LoginGQL, MeGQL, UserFieldsFragment } from '../../graphql/generated/graphql';
import { TOKEN_KEY } from '../constants';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly loginGql = inject(LoginGQL);
  private readonly meGql = inject(MeGQL);

  private readonly _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private readonly _user = signal<UserFieldsFragment | null>(null);

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token());

  async login(email: string, password: string): Promise<void> {
    const result = await firstValueFrom(
      this.loginGql.mutate({ variables: { input: { email, password } } })
    );
    const token = result.data?.login.accessToken;
    if (!token) throw new Error('No token received');
    localStorage.setItem(TOKEN_KEY, token);
    this._token.set(token);
    await this.loadCurrentUser();
    this.router.navigate(['/']);
  }

  async loadCurrentUser(): Promise<void> {
    try {
      const result = await firstValueFrom(
        this.meGql.fetch({ fetchPolicy: 'network-only' })
      );
      this._user.set(result.data?.me ?? null);
    } catch {
      this.clearSession();
    }
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    this._token.set(null);
    this._user.set(null);
  }
}
