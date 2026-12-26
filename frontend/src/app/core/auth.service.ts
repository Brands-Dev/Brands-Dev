import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

const STORAGE_KEY = 'brandsdev.admin_token';

interface LoginResponse {
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private url = `${environment.apiBaseUrl}/api/admin/login`;

  readonly token = signal<string | null>(localStorage.getItem(STORAGE_KEY));

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(this.url, { username, password })
      .pipe(
        tap((response) => {
          localStorage.setItem(STORAGE_KEY, response.token);
          this.token.set(response.token);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.token.set(null);
  }

  /** True while the stored token exists and hasn't expired (the Worker issues 8h tokens). */
  isAuthenticated(): boolean {
    const token = this.token();
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (typeof payload.exp === 'number' && payload.exp * 1000 > Date.now()) return true;
    } catch {
      // malformed token: treat as logged out
    }
    this.logout();
    return false;
  }
}
