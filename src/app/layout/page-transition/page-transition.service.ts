import { Injectable, inject, signal } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { isAdminTabSwitch } from '../../core/admin-tabs';

export const SLIDE_MS = 450;
export const FLATTEN_MS = 120;
const HOLD_MS = 150;

/**
 * below: waiting under the page · rising: moving up with a rounded top ·
 * covered: full screen, flat · above: left through the top with a rounded bottom
 */
export type CurtainPhase = 'below' | 'rising' | 'covered' | 'above';

/**
 * Full-screen curtain between pages (same sequence as the original preloader): it rises
 * with a rounded top, flattens once it covers the screen, the route swaps behind it, then
 * it keeps going up and leaves through the top with a rounded bottom.
 */
@Injectable({ providedIn: 'root' })
export class PageTransitionService {
  // Starts covering the screen: the first load reveals the page like the old preloader.
  readonly phase = signal<CurtainPhase>('covered');
  readonly animate = signal(true);
  readonly title = signal('');

  async cover(title: string): Promise<void> {
    this.title.set(title);
    if (this.phase() === 'covered') return;

    if (this.phase() === 'above') {
      // Jump back under the page without animating, then rise from there.
      this.animate.set(false);
      this.phase.set('below');
      await nextFrame();
      await nextFrame();
    }

    this.animate.set(true);
    this.phase.set('rising');
    await wait(SLIDE_MS);
    this.phase.set('covered');
    await wait(FLATTEN_MS);
  }

  reveal(): void {
    setTimeout(() => {
      this.animate.set(true);
      this.phase.set('above');
    }, HOLD_MS);
  }
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** Holds every navigation until the curtain fully covers the old page. */
export const coverBeforeNavigate: CanActivateChildFn = async (route, state) => {
  // Runs once per activated route: only the leaf covers. Admin tabs swap without the curtain.
  if (route.firstChild || isAdminTabSwitch(inject(Router).url, state.url)) return true;
  await inject(PageTransitionService).cover((route.data['title'] as string) ?? '');
  return true;
};
