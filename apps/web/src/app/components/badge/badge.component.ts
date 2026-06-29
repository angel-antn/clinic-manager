import { Component, input } from '@angular/core';

@Component({
  selector: 'cm-badge',
  standalone: true,
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.css',
})
export class CmBadgeComponent {
  readonly variant = input<'blue' | 'gray' | 'green' | 'red' | 'amber'>('gray');
}
