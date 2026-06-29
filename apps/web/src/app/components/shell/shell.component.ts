import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';
import { CmSidebarComponent } from '../sidebar/sidebar.component';
import { CmIconComponent } from '../icon/icon.component';

@Component({
  selector: 'cm-shell',
  standalone: true,
  imports: [RouterOutlet, CmSidebarComponent, CmIconComponent],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.css',
})
export class CmShellComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly sidebarOpen = signal(false);

  ngOnInit(): void {
    if (!this.auth.user()) this.auth.loadCurrentUser();

    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.sidebarOpen.set(false));
  }
}
