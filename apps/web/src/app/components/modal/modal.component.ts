import { Component, input, output } from '@angular/core';
import { CmIconComponent } from '../icon/icon.component';

@Component({
  selector: 'cm-modal',
  standalone: true,
  imports: [CmIconComponent],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
})
export class CmModalComponent {
  readonly title = input('');
  readonly description = input('');
  readonly close = output<void>();
}
