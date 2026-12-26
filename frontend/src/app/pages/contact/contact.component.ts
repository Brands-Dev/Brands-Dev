import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ContactService } from '../../core/contact.service';
import { TranslateService } from '../../core/i18n/translate.service';
import { environment } from '../../../environments/environment';
import { SocialLinksComponent } from '../../layout/social-links/social-links.component';
import { BreadcrumbsComponent } from '../../layout/breadcrumbs/breadcrumbs.component';
import { ArrowLinkComponent } from '../../shared/arrow-link/arrow-link.component';

declare global {
  interface Window {
    turnstile?: { reset: (widget?: string) => void };
    onTurnstileSuccess?: (token: string) => void;
  }
}

type SubmitState = 'idle' | 'sending' | 'success' | 'error';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, TranslatePipe, SocialLinksComponent, BreadcrumbsComponent, ArrowLinkComponent],
  templateUrl: './contact.component.html',
})
export class ContactComponent implements OnInit {
  private fb = inject(FormBuilder);
  private contactService = inject(ContactService);
  private i18n = inject(TranslateService);

  readonly crumbs = [{ label: 'Home', link: '/' }, { label: 'Contato' }];
  readonly turnstileSiteKey = environment.turnstileSiteKey;
  readonly turnstileToken = signal('');
  readonly state = signal<SubmitState>('idle');
  readonly errorMessage = signal('');

  readonly motivoOptions = [
    'motivo-contratacao-site',
    'motivo-consultar-servicos',
    'motivo-orcamento',
    'motivo-parceria',
    'motivo-outras',
  ];

  readonly encontrouOptions = [
    'encontrou-google',
    'encontrou-linkedin',
    'encontrou-instagram',
    'encontrou-indicacao',
    'encontrou-outros',
  ];

  readonly form = this.fb.nonNullable.group({
    nome: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    tel: ['', Validators.required],
    assunto: ['', Validators.required],
    motivo: ['', Validators.required],
    encontrou: ['', Validators.required],
    mensagem: ['', Validators.required],
  });

  ngOnInit(): void {
    window.onTurnstileSuccess = (token: string) => this.turnstileToken.set(token);
    if (!document.querySelector('script[data-turnstile]')) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      script.defer = true;
      script.setAttribute('data-turnstile', 'true');
      document.head.appendChild(script);
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.state.set('error');
      this.errorMessage.set(this.i18n.translate('contact-error-required'));
      return;
    }

    if (!this.turnstileToken()) {
      this.state.set('error');
      this.errorMessage.set(this.i18n.translate('contact-error-turnstile'));
      return;
    }

    this.state.set('sending');

    this.contactService
      .send({ ...this.form.getRawValue(), turnstileToken: this.turnstileToken() })
      .subscribe({
        next: (response) => {
          if (response.status === 'sucesso') {
            this.state.set('success');
            this.form.reset();
            this.turnstileToken.set('');
            window.turnstile?.reset();
          } else {
            this.state.set('error');
            this.errorMessage.set(response.error ?? this.i18n.translate('contact-error-generic'));
          }
        },
        error: () => {
          this.state.set('error');
          this.errorMessage.set(this.i18n.translate('contact-error-generic'));
        },
      });
  }
}
