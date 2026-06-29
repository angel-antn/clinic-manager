import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/pages/login/login.component';
import { CmShellComponent } from './components/shell/shell.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { UsersListComponent } from './features/users/pages/users-list/users-list.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: CmShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'users',
        component: UsersListComponent,
        canActivate: [adminGuard],
      },
      { path: '', redirectTo: 'users', pathMatch: 'full' },
    ],
  },
];
