import { Component, input } from '@angular/core';

@Component({
  selector: 'cm-button',
  standalone: true,
  templateUrl: './button.component.html',
  styleUrl: './button.component.css',
})
export class CmButtonComponent {
  readonly variant = input<'primary' | 'ghost' | 'gradient' | 'danger' | 'danger-outline' | 'white'>('primary');
  readonly size = input<'sm' | 'lg' | ''>('');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input(false);
}
