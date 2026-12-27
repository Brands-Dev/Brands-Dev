import { Component, ElementRef, HostListener, effect, inject, signal, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateService, Lang } from '../../core/i18n/translate.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ThemeService } from '../../core/theme.service';
import { SocialLinksComponent } from '../social-links/social-links.component';
import { ArrowLinkComponent } from '../../shared/arrow-link/arrow-link.component';
import { SITE_INFO } from '../../core/site-info';

// Past this point the in-flow header is fully off-screen, so it can become a hidden fixed bar.
const FIXED_FROM_Y = 300;

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, TranslatePipe, SocialLinksComponent, ArrowLinkComponent],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  i18n = inject(TranslateService);
  theme = inject(ThemeService);
  readonly info = SITE_INFO;
  menuOpen = signal(false);

  readonly fixed = signal(false);
  readonly visible = signal(true);
  readonly animate = signal(false);
  private lastY = 0;
  private readonly mobileMenu = viewChild.required<ElementRef<HTMLElement>>('mobileMenu');
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly links = [
    { path: '/', labelKey: 'menu-item-01' },
    { path: '/quem-sou', labelKey: 'menu-item-02' },
    { path: '/projetos', labelKey: 'menu-item-03' },
    { path: '/certificados', labelKey: 'menu-item-05' },
  ];


  readonly langs: { code: Lang; label: string; flag: string }[] = [
    { code: 'pt', label: 'Português', flag: '/img/flags/br.svg' },
    { code: 'en', label: 'English', flag: '/img/flags/us.svg' },
  ];

  constructor() {
    // The offcanvas covers the page, so the page behind it must not scroll.
    effect(() => {
      document.body.style.overflow = this.menuOpen() ? 'hidden' : '';
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const y = window.scrollY;
    const goingUp = y < this.lastY;
    this.lastY = y;

    if (!this.fixed()) {
      if (y >= FIXED_FROM_Y) {
        this.animate.set(false);
        this.visible.set(false);
        this.fixed.set(true);
      }
      return;
    }

    if (y < 20) {
      this.fixed.set(false);
      this.visible.set(true);
      this.animate.set(false);
      return;
    }

    this.animate.set(true);
    this.visible.set(goingUp);
    if (!goingUp) this.menuOpen.set(false);
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.menuOpen()) return;
    if (event.key === 'Escape') {
      this.closeMenu();
      this.toggler()?.focus();
    } else if (event.key === 'Tab') {
      this.keepFocusInMenu(event);
    }
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  /** While the menu is open, Tab cycles through its links and the close button only. */
  private keepFocusInMenu(event: KeyboardEvent): void {
    const toggler = this.toggler();
    const items = [
      ...(toggler ? [toggler] : []),
      ...this.mobileMenu().nativeElement.querySelectorAll<HTMLElement>('a[href], button'),
    ];
    if (!items.length) return;
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = event.shiftKey ? index - 1 : index + 1;
    event.preventDefault();
    items[(next + items.length) % items.length].focus();
  }

  private toggler(): HTMLElement | null {
    return this.host.nativeElement.querySelector('.navbar-toggler');
  }

  setLang(lang: Lang): void {
    this.i18n.setLang(lang);
  }
}
