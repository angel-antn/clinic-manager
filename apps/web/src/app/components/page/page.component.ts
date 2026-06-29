import { Component, input } from '@angular/core';

@Component({
  selector: 'cm-page',
  standalone: true,
  templateUrl: './page.component.html',
  styleUrl: './page.component.css',
})
export class CmPageComponent {
  readonly title = input('');
}
