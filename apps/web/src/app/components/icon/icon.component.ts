import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import * as feather from 'feather-icons';

@Component({
  selector: 'cm-icon',
  standalone: true,
  template: `<span [innerHTML]="svg()"></span>`,
  styles: [`:host { display: inline-flex; align-items: center; line-height: 0; }`],
})
export class CmIconComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly name = input.required<string>();
  readonly size = input(16);

  readonly svg = computed((): SafeHtml => {
    const icon = (feather.icons as Record<string, feather.FeatherIcon>)[this.name()];
    if (!icon) return '';
    return this.sanitizer.bypassSecurityTrustHtml(
      icon.toSvg({ width: this.size(), height: this.size(), 'stroke-width': 1.75 })
    );
  });
}
