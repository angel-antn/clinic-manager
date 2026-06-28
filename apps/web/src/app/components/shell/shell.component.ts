import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CmSidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'cm-shell',
  standalone: true,
  imports: [RouterOutlet, CmSidebarComponent],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.css',
})
export class CmShellComponent implements OnInit {
  private readonly auth = inject(AuthService);

  ngOnInit(): void {
    if (!this.auth.user()) {
      this.auth.loadCurrentUser();
    }
  }
}
