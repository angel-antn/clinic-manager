import { Component, input } from '@angular/core';

@Component({
  selector: 'cm-card',
  standalone: true,
  templateUrl: './card.component.html',
  styleUrl: './card.component.css',
})
export class CmCardComponent {
  readonly title = input('');
  readonly description = input('');
}
