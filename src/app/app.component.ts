import { Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { NavbarComponent } from './layout/navbar/navbar.component';
import { FooterComponent } from './layout/footer/footer.component';
import { PageTransitionComponent } from './layout/page-transition/page-transition.component';
import { CursorComponent } from './layout/cursor/cursor.component';
import { isAdminTabSwitch } from './core/admin-tabs';

const PAGE_ENTRANCE = ['animated', 'fadeInUpBig'];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, PageTransitionComponent, CursorComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  constructor() {
    // Original .wrapper-content "wow fadeInUpBig" (1.5s), replayed on every navigation.
    // Admin tabs slide their own content instead.
    let previousUrl = '';
    const subscription = inject(Router)
      .events.pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        if (!isAdminTabSwitch(previousUrl, event.urlAfterRedirects)) this.playEntrance();
        previousUrl = event.urlAfterRedirects;
      });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  private playEntrance(): void {
    const el = this.page().nativeElement;
    el.classList.remove(...PAGE_ENTRANCE);
    void el.offsetWidth; // restart the animation
    el.classList.add(...PAGE_ENTRANCE);
  }

  // Drop the classes when done: the kept transform would trap position:fixed children.
  onAnimationEnd(event: AnimationEvent): void {
    if (event.target === event.currentTarget) {
      (event.currentTarget as HTMLElement).classList.remove(...PAGE_ENTRANCE);
    }
  }
}
