import { Component, DestroyRef, computed, inject } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, Router } from '@angular/router';
import { filter } from 'rxjs';
import { FLATTEN_MS, PageTransitionService, SLIDE_MS } from './page-transition.service';

const POSITION = {
  below: 'translateY(100%)',
  rising: 'translateY(0)',
  covered: 'translateY(0)',
  above: 'translateY(-100%)',
};
// Rounded top while rising, flat once covering, rounded bottom while leaving.
const RADIUS = {
  below: '50% 50% 0 0',
  rising: '50% 50% 0 0',
  covered: '0',
  above: '0 0 50% 50%',
};

@Component({
  selector: 'app-page-transition',
  imports: [],
  templateUrl: './page-transition.component.html',
})
export class PageTransitionComponent {
  readonly transition = inject(PageTransitionService);

  readonly transform = computed(() => POSITION[this.transition.phase()]);
  readonly radius = computed(() => RADIUS[this.transition.phase()]);
  readonly cssTransition = computed(() =>
    this.transition.animate()
      ? `transform ${SLIDE_MS}ms cubic-bezier(0.65, 0, 0.35, 1), border-radius ${FLATTEN_MS}ms ease`
      : 'none',
  );

  constructor() {
    const subscription = inject(Router)
      .events.pipe(
        filter(
          (event) =>
            event instanceof NavigationEnd ||
            event instanceof NavigationCancel ||
            event instanceof NavigationError,
        ),
      )
      .subscribe(() => this.transition.reveal());
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }
}
