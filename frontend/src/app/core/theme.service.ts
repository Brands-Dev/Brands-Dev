import { Injectable, effect, signal } from '@angular/core';

const STORAGE_KEY = 'brandsdev.theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly dark = signal<boolean>(this.readStoredTheme());

  constructor() {
    effect(() => {
      document.documentElement.classList.toggle('dark', this.dark());
      localStorage.setItem(STORAGE_KEY, this.dark() ? 'dark' : 'light');
    });
  }

  toggle(): void {
    this.dark.update((value) => !value);
  }

  private readStoredTheme(): boolean {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? stored === 'dark' : true;
  }
}
