import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Project } from './project.model';
import { Category } from './categories.service';
import { Certificate } from './certificates.service';

export type ProjectInput = Omit<Project, 'id'>;

export interface ContactMessage {
  id: number;
  nome: string;
  email: string;
  tel: string;
  assunto: string;
  motivo: string;
  encontrou: string;
  mensagem: string;
  lida: boolean;
  criadoEm: string;
}

/** Admin-only endpoints; the token is added by adminAuthInterceptor. */
@Injectable({ providedIn: 'root' })
export class AdminService {
  /** Unread contact messages, shown on the Mensagens tab. */
  readonly unread = signal(0);

  private http = inject(HttpClient);
  private base = `${environment.apiBaseUrl}/api/admin`;

  create(project: ProjectInput): Observable<Project> {
    return this.http.post<Project>(`${this.base}/projetos`, project);
  }

  update(id: string, project: ProjectInput): Observable<Project> {
    return this.http.put<Project>(`${this.base}/projetos/${encodeURIComponent(id)}`, project);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/projetos/${encodeURIComponent(id)}`);
  }

  upload(file: File): Observable<{ key: string; url: string }> {
    const body = new FormData();
    body.append('file', file);
    return this.http.post<{ key: string; url: string }>(`${this.base}/upload`, body);
  }

  createCertificate(certificate: Omit<Certificate, 'id'>): Observable<Certificate> {
    return this.http.post<Certificate>(`${this.base}/certificados`, certificate);
  }

  updateCertificate(certificate: Certificate): Observable<Certificate> {
    return this.http.put<Certificate>(`${this.base}/certificados/${certificate.id}`, certificate);
  }

  deleteCertificate(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/certificados/${id}`);
  }

  createCategory(category: Category): Observable<Category> {
    return this.http.post<Category>(`${this.base}/categorias`, category);
  }

  updateCategory(category: Category): Observable<Category> {
    return this.http.put<Category>(`${this.base}/categorias/${encodeURIComponent(category.slug)}`, category);
  }

  /** Saves the category order shown in the list (first = ordem 1). */
  reorderCategories(slugs: string[]): Observable<void> {
    return this.http.put<void>(`${this.base}/categorias/ordem`, { slugs });
  }

  deleteCategory(slug: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/categorias/${encodeURIComponent(slug)}`);
  }

  messages(): Observable<ContactMessage[]> {
    return this.http.get<ContactMessage[]>(`${this.base}/mensagens`);
  }

  setMessageRead(id: number, lida: boolean): Observable<unknown> {
    return this.http.patch(`${this.base}/mensagens/${id}`, { lida });
  }

  deleteMessage(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/mensagens/${id}`);
  }
}
