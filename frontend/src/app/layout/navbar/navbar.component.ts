import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateService, Lang } from '../../core/i18n/translate.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ThemeService } from '../../core/theme.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  i18n = inject(TranslateService);
  theme = inject(ThemeService);
  menuOpen = signal(false);

  readonly links = [
    { path: '/', labelKey: 'menu-item-01' },
    { path: '/quem-sou', labelKey: 'menu-item-02' },
    { path: '/projetos', labelKey: 'menu-item-03' },
  ];

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  setLang(lang: Lang): void {
    this.i18n.setLang(lang);
  }
}
