import { Routes } from '@angular/router';
import { StyleguideComponent } from './styleguide/styleguide.component';

export const routes: Routes = [
  { path: 'styleguide', component: StyleguideComponent },
  { path: '', redirectTo: 'styleguide', pathMatch: 'full' },
];
