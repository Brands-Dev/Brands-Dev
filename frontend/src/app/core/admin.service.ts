import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Project } from './project.model';

export type ProjectInput = Omit<Project, 'id'>;

/** Admin-only endpoints; the token is added by adminAuthInterceptor. */
@Injectable({ providedIn: 'root' })
export class AdminService {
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

  /** Forces the public site to re-read the sheet (e.g. after editing it directly in Google). */
  revalidate(): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.base}/cache/revalidate`, {});
  }
}
