import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export type Lang = 'pt' | 'en';

const STORAGE_KEY = 'brandsdev.lang';

@Injectable({ providedIn: 'root' })
export class TranslateService {
  private http = inject(HttpClient);

  private dictionaries: Partial<Record<Lang, Record<string, string>>> = {};
  private lang = signal<Lang>(this.readStoredLang());
  readonly currentLang = this.lang.asReadonly();
  private strings = signal<Record<string, string>>({});

  constructor() {
    this.loadLang(this.lang());
  }

  setLang(lang: Lang): void {
    if (lang === this.lang()) return;
    this.lang.set(lang);
    localStorage.setItem(STORAGE_KEY, lang);
    this.loadLang(lang);
  }

  translate(key: string): string {
    return this.strings()[key] ?? key;
  }

  private async loadLang(lang: Lang): Promise<void> {
    if (!this.dictionaries[lang]) {
      this.dictionaries[lang] = await firstValueFrom(
        this.http.get<Record<string, string>>(`/i18n/${lang}.json`),
      );
    }
    this.strings.set(this.dictionaries[lang]!);
  }

  private readStoredLang(): Lang {
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    return stored === 'en' ? 'en' : 'pt';
  }
}
