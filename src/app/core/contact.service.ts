import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ContactPayload {
  nome: string;
  email: string;
  tel: string;
  assunto: string;
  motivo: string;
  encontrou: string;
  mensagem: string;
  turnstileToken: string;
  /** Language of the visitor's confirmation email. */
  lang: string;
}

export interface ContactResponse {
  status: 'sucesso' | 'error';
  error?: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private http = inject(HttpClient);
  private url = `${environment.apiBaseUrl}/api/contato`;

  send(payload: ContactPayload): Observable<ContactResponse> {
    return this.http.post<ContactResponse>(this.url, payload);
  }
}
