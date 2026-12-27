import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Lang } from './i18n/translate.service';

export interface Certificate {
  id: number;
  titulo: string;
  instituicao: string;
  /** YYYY-MM or YYYY. */
  data: string;
  cargaHoraria: string;
  linkValidacao: string;
  arquivoUrl: string;
}

/** "2025-03" → "mar. de 2025" / "Mar 2025"; a bare year stays as is. */
export function certificateDate(data: string, lang: Lang): string {
  const [year, month] = data.split('-').map(Number);
  if (!month) return data;
  return new Date(year, month - 1).toLocaleDateString(lang === 'en' ? 'en-US' : 'pt-BR', { month: 'short', year: 'numeric' });
}

@Injectable({ providedIn: 'root' })
export class CertificatesService {
  private http = inject(HttpClient);

  list(): Observable<Certificate[]> {
    return this.http.get<Certificate[]>(`${environment.apiBaseUrl}/api/certificados`);
  }
}
