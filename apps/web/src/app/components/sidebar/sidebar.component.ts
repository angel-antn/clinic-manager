import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CmButtonComponent } from '../button/button.component';
import { CmIconComponent } from '../icon/icon.component';

@Component({
  selector: 'cm-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CmButtonComponent, CmIconComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class CmSidebarComponent {
  readonly auth = inject(AuthService);

  get initials(): string {
    const user = this.auth.user();
    if (!user) return '';
    return (user.name[0] + user.lastName[0]).toUpperCase();
  }
}
