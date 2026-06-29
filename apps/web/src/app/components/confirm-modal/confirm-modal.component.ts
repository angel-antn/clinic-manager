import { Component, input, output } from '@angular/core';
import { CmButtonComponent } from '../button/button.component';
import { CmModalComponent } from '../modal/modal.component';

@Component({
  selector: 'cm-confirm-modal',
  standalone: true,
  imports: [CmModalComponent, CmButtonComponent],
  templateUrl: './confirm-modal.component.html',
})
export class CmConfirmModalComponent {
  readonly title = input('¿Estás seguro?');
  readonly message = input('');
  readonly confirmLabel = input('Eliminar');
  readonly loading = input(false);

  readonly confirm = output<void>();
  readonly close = output<void>();
}
