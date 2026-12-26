import { Component } from '@angular/core';

/** Original `.btn-icon`: pill with a white circle whose arrow slides out and back in on hover. */
@Component({
  selector: '[appArrowLink]',
  imports: [],
  host: { class: 'btn-icon' },
  template: `
    <span><ng-content /></span>
    <span class="btn-icon__arrow" aria-hidden="true">
      <i class="ph ph-arrow-right"></i>
      <i class="ph ph-arrow-right"></i>
    </span>
  `,
})
export class ArrowLinkComponent {}
