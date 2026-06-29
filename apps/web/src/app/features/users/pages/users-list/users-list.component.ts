import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Subject, Subscription, firstValueFrom } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import {
  GetUsersGQL,
  SetUserActiveGQL,
  UserFieldsFragment,
} from '../../../../../graphql/generated/graphql';
import { AuthService } from '../../../../services/auth.service';
import { CmButtonComponent } from '../../../../components/button/button.component';
import { CmInputComponent } from '../../../../components/input/input.component';
import { CmIconComponent } from '../../../../components/icon/icon.component';
import { UsersTableComponent } from '../../components/users-table/users-table.component';
import { CreateUserModalComponent } from '../../components/create-user-modal/create-user-modal.component';
import { EditUserModalComponent } from '../../components/edit-user-modal/edit-user-modal.component';

const PAGE_SIZE = 20;

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    CmButtonComponent,
    CmInputComponent,
    CmIconComponent,
    UsersTableComponent,
    CreateUserModalComponent,
    EditUserModalComponent,
  ],
  templateUrl: './users-list.component.html',
  styleUrl: './users-list.component.css',
})
export class UsersListComponent implements OnInit, OnDestroy {
  private readonly getUsersGql = inject(GetUsersGQL);
  private readonly setUserActiveGql = inject(SetUserActiveGQL);
  readonly auth = inject(AuthService);

  readonly search = signal('');
  readonly users = signal<UserFieldsFragment[]>([]);
  readonly total = signal(0);
  readonly page = signal(1);
  readonly loading = signal(false);
  readonly showCreateModal = signal(false);
  readonly editTarget = signal<UserFieldsFragment | null>(null);

  private readonly search$ = new Subject<string>();
  private sub?: Subscription;

  get totalPages(): number {
    return Math.ceil(this.total() / PAGE_SIZE);
  }

  get showPagination(): boolean {
    return this.total() > PAGE_SIZE;
  }

  ngOnInit(): void {
    this.sub = this.search$
      .pipe(
        debounceTime(350),
        distinctUntilChanged(),
        switchMap((search: string) => {
          this.loading.set(true);
          this.page.set(1);
          return this.getUsersGql.fetch({
            variables: { filter: { search: search || undefined, page: 1, limit: PAGE_SIZE } },
          });
        })
      )
      .subscribe((result) => {
        const users = result.data?.users;
        this.users.set((users?.items ?? []) as UserFieldsFragment[]);
        this.total.set(users?.total ?? 0);
        this.loading.set(false);
      });

    this.loadPage(1);
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  onSearchChange(value: string): void {
    this.search.set(value);
    this.search$.next(value);
  }

  async loadPage(page: number): Promise<void> {
    this.loading.set(true);
    this.page.set(page);
    try {
      const result = await firstValueFrom(
        this.getUsersGql.fetch({
          variables: { filter: { search: this.search() || undefined, page, limit: PAGE_SIZE } },
        })
      );
      const users = result.data?.users;
      this.users.set((users?.items ?? []) as UserFieldsFragment[]);
      this.total.set(users?.total ?? 0);
    } finally {
      this.loading.set(false);
    }
  }

  onUserCreated(user: UserFieldsFragment): void {
    this.users.update((list) => [user, ...list]);
    this.total.update((t) => t + 1);
  }

  onUserUpdated(updated: UserFieldsFragment): void {
    this.users.update((list) =>
      list.map((u) => (u.id === updated.id ? updated : u))
    );
  }

  async onToggleActive(user: UserFieldsFragment): Promise<void> {
    try {
      const result = await firstValueFrom(
        this.setUserActiveGql.mutate({
          variables: { input: { id: user.id, isActive: !user.isActive } },
        })
      );
      const updated = result.data?.setUserActive;
      if (updated) this.onUserUpdated(updated as UserFieldsFragment);
    } catch {
      // silently ignore; user row stays unchanged
    }
  }
}
