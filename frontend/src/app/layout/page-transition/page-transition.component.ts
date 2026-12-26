import { Component, DestroyRef, inject } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, Router } from '@angular/router';
import { filter } from 'rxjs';
import { PageTransitionService, SLIDE_MS } from './page-transition.service';

@Component({
  selector: 'app-page-transition',
  imports: [],
  templateUrl: './page-transition.component.html',
})
export class PageTransitionComponent {
  readonly transition = inject(PageTransitionService);
  readonly slideMs = SLIDE_MS;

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
