import { Component, input, output } from '@angular/core';

@Component({
  selector: 'cm-input',
  standalone: true,
  templateUrl: './input.component.html',
  styleUrl: './input.component.css',
})
export class CmInputComponent {
  readonly label = input('');
  readonly id = input('');
  readonly type = input('text');
  readonly placeholder = input('');
  readonly value = input('');
  readonly autocomplete = input('');
  readonly disabled = input(false);
  readonly invalid = input(false);

  readonly valueChange = output<string>();

  onInput(event: Event): void {
    this.valueChange.emit((event.target as HTMLInputElement).value);
  }
}
