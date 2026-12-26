import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Project } from './project.model';

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiBaseUrl}/api/projetos`;

  list(): Observable<Project[]> {
    return this.http.get<Project[]>(this.baseUrl);
  }

  getBySlug(slug: string): Observable<Project> {
    return this.http.get<Project>(`${this.baseUrl}/${slug}`);
  }
}
