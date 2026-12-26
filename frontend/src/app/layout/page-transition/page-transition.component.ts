import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RoutesRecognized } from '@angular/router';
import { filter } from 'rxjs';

type Phase = 'hidden' | 'visible' | 'leaving';

const HOLD_MS = 500;
const SLIDE_MS = 600;

@Component({
  selector: 'app-page-transition',
  imports: [],
  templateUrl: './page-transition.component.html',
})
export class PageTransitionComponent implements OnInit {
  private router = inject(Router);

  readonly phase = signal<Phase>('hidden');
  readonly instant = signal(false);
  readonly title = signal('');

  get overlayClass(): string {
    const base =
      'fixed inset-0 z-[9999] flex items-center justify-center bg-secondary dark:bg-[#141517] [border-radius:50%_50%_0_0/60px_60px_0_0]';
    const transition = this.instant()
      ? 'duration-0'
      : `transition-transform duration-[${SLIDE_MS}ms] ease-[cubic-bezier(0.65,0,0.35,1)]`;
    const position =
      this.phase() === 'hidden'
        ? 'translate-y-full'
        : this.phase() === 'visible'
          ? 'translate-y-0'
          : '-translate-y-full';

    return `${base} ${transition} ${position}`;
  }

  ngOnInit(): void {
    this.router.events
      .pipe(filter((event): event is RoutesRecognized => event instanceof RoutesRecognized))
      .subscribe((event) => {
        const deepest = this.deepestChild(event.state.root);
        this.title.set((deepest.data['title'] as string) ?? '');

        this.instant.set(false);
        this.phase.set('visible');

        setTimeout(() => {
          this.phase.set('leaving');

          setTimeout(() => {
            this.instant.set(true);
            this.phase.set('hidden');
          }, SLIDE_MS);
        }, HOLD_MS);
      });
  }

  private deepestChild(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
    let node = route;
    while (node.firstChild) node = node.firstChild;
    return node;
  }
}
