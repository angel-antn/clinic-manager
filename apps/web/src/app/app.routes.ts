import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/pages/login/login.component';
import { CmShellComponent } from './components/shell/shell.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { UsersListComponent } from './features/users/pages/users-list/users-list.component';
import { PatientsListComponent } from './features/patients/pages/patients-list/patients-list.component';
import { PatientDetailComponent } from './features/patients/pages/patient-detail/patient-detail.component';
import { RecordsListComponent } from './features/medical-records/pages/records-list/records-list.component';
import { PatientStatsComponent } from './features/statistics/pages/patient-stats/patient-stats.component';
import { DiagnosesStatsComponent } from './features/statistics/pages/diagnoses-stats/diagnoses-stats.component';
import { GlobalStatsComponent } from './features/statistics/pages/global-stats/global-stats.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: CmShellComponent,
    canActivate: [authGuard],
    children: [
      { path: 'patients', component: PatientsListComponent },
      { path: 'patients/:id', component: PatientDetailComponent },
      { path: 'patients/:id/records', component: RecordsListComponent },
      {
        path: 'users',
        component: UsersListComponent,
        canActivate: [adminGuard],
      },
      {
        path: 'statistics/patient/:id',
        component: PatientStatsComponent,
        canActivate: [adminGuard],
      },
      {
        path: 'statistics/diagnoses',
        component: DiagnosesStatsComponent,
        canActivate: [adminGuard],
      },
      {
        path: 'statistics/global',
        component: GlobalStatsComponent,
        canActivate: [adminGuard],
      },
      { path: 'statistics', redirectTo: 'statistics/diagnoses', pathMatch: 'full' },
      { path: '', redirectTo: 'patients', pathMatch: 'full' },
    ],
  },
];
