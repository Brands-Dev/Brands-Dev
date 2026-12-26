import { Injectable, inject, signal } from '@angular/core';
import { CanActivateChildFn } from '@angular/router';

export const SLIDE_MS = 600;
const HOLD_MS = 350;

/**
 * Full-screen curtain between pages: it rises to cover 100% of the screen, the route
 * only swaps once it is fully covered, then it slides back down over the new page.
 */
@Injectable({ providedIn: 'root' })
export class PageTransitionService {
  // Starts covering the screen: the first load reveals the page like the old preloader.
  readonly covered = signal(true);
  readonly title = signal('');

  cover(title: string): Promise<void> {
    this.title.set(title);
    if (this.covered()) return Promise.resolve();

    this.covered.set(true);
    return new Promise((resolve) => setTimeout(resolve, SLIDE_MS));
  }

  reveal(): void {
    setTimeout(() => this.covered.set(false), HOLD_MS);
  }
}

/** Holds every navigation until the curtain fully covers the old page. */
export const coverBeforeNavigate: CanActivateChildFn = async (route) => {
  await inject(PageTransitionService).cover((route.data['title'] as string) ?? '');
  return true;
};
