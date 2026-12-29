import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Lang } from './i18n/translate.service';

export interface Category {
  slug: string;
  nomePt: string;
  nomeEn: string;
  ordem: number;
}

export const categoryLabel = (category: Category, lang: Lang) =>
  lang === 'en' ? category.nomeEn || category.nomePt : category.nomePt;

/** Slug → display name, for showing a project's categories. */
export const categoryNames = (categories: Category[], lang: Lang): Partial<Record<string, string>> =>
  Object.fromEntries(categories.map((c) => [c.slug, categoryLabel(c, lang)]));

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  private http = inject(HttpClient);

  list(): Observable<Category[]> {
    return this.http.get<Category[]>(`${environment.apiBaseUrl}/api/categorias`);
  }
}
