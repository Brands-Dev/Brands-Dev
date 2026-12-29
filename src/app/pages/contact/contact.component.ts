import { Component, ElementRef, OnDestroy, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ContactService } from '../../core/contact.service';
import { TranslateService } from '../../core/i18n/translate.service';
import { ThemeService } from '../../core/theme.service';
import { environment } from '../../../environments/environment';
import { SITE_INFO } from '../../core/site-info';
import { SocialLinksComponent } from '../../layout/social-links/social-links.component';
import { BreadcrumbsComponent } from '../../layout/breadcrumbs/breadcrumbs.component';
import { ArrowLinkComponent } from '../../shared/arrow-link/arrow-link.component';
import { SelectComponent } from '../../shared/select/select.component';

interface Turnstile {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const TURNSTILE_SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let turnstileLoaded: Promise<Turnstile> | undefined;

/** Loads the Turnstile script once per app; later contact visits reuse it. */
function loadTurnstile(): Promise<Turnstile> {
  turnstileLoaded ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT;
    script.async = true;
    script.onload = () => resolve(window.turnstile!);
    script.onerror = () => reject(new Error('Turnstile failed to load'));
    document.head.appendChild(script);
  });
  return turnstileLoaded;
}

type SubmitState = 'idle' | 'sending' | 'success' | 'error';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, TranslatePipe, SocialLinksComponent, BreadcrumbsComponent, ArrowLinkComponent, SelectComponent],
  templateUrl: './contact.component.html',
})
export class ContactComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private contactService = inject(ContactService);
  private i18n = inject(TranslateService);
  readonly info = SITE_INFO;
  private theme = inject(ThemeService);

  private readonly captchaEl = viewChild.required<ElementRef<HTMLElement>>('captcha');
  private turnstile?: Turnstile;
  private widgetId?: string;
  private destroyed = false;

  readonly crumbs = [{ label: 'Home', link: '/' }, { label: 'Contato' }];
  readonly turnstileToken = signal('');
  readonly captchaUnavailable = signal(false);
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

  /** Options with their text in the current language (the stored value stays the key). */
  readonly motivoOptionsSelect = computed(() => this.motivoOptions.map((key) => ({ value: key, label: this.i18n.translate(key) })));
  readonly encontrouOptionsSelect = computed(() => this.encontrouOptions.map((key) => ({ value: key, label: this.i18n.translate(key) })));

  readonly form = this.fb.nonNullable.group({
    nome: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    tel: ['', [Validators.required, Validators.pattern(/^\(\d{2}\) \d{4,5}-\d{4}$/)]],
    assunto: ['', Validators.required],
    motivo: ['', Validators.required],
    encontrou: ['', Validators.required],
    mensagem: ['', Validators.required],
  });

  /** Formats the phone as (11) 4002-8922 or (11) 91234-5678 while typing. */
  maskPhone(): void {
    const control = this.form.controls.tel;
    control.setValue(formatPhone(control.value), { emitEvent: false });
  }

  ngOnInit(): void {
    this.mountCaptcha();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.widgetId) this.turnstile?.remove(this.widgetId);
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
      .send({ ...this.form.getRawValue(), turnstileToken: this.turnstileToken(), lang: this.i18n.currentLang() })
      .subscribe({
        next: (response) => {
          // A Turnstile token is single-use: get a fresh one whatever the outcome.
          this.resetCaptcha();
          if (response.status === 'sucesso') {
            this.state.set('success');
            this.form.reset();
          } else {
            this.state.set('error');
            this.errorMessage.set(response.error ?? this.i18n.translate('contact-error-generic'));
          }
        },
        error: () => {
          this.resetCaptcha();
          this.state.set('error');
          this.errorMessage.set(this.i18n.translate('contact-error-generic'));
        },
      });
  }

  private async mountCaptcha(): Promise<void> {
    try {
      // The site key comes from the Worker (secret / .dev.vars), not from the build.
      const [config, turnstile] = await Promise.all([
        firstValueFrom(this.http.get<{ turnstileSiteKey: string }>(`${environment.apiBaseUrl}/api/config`)),
        loadTurnstile(),
      ]);
      if (this.destroyed) return;
      if (!config.turnstileSiteKey) throw new Error('TURNSTILE_SITE_KEY is not configured on the Worker');

      this.turnstile = turnstile;
      this.widgetId = turnstile.render(this.captchaEl().nativeElement, {
        sitekey: config.turnstileSiteKey,
        theme: this.theme.dark() ? 'dark' : 'light',
        callback: (token: string) => this.turnstileToken.set(token),
        'expired-callback': () => this.turnstileToken.set(''),
        'error-callback': () => this.turnstileToken.set(''),
      });
    } catch (error) {
      console.error(error);
      this.captchaUnavailable.set(true);
    }
  }

  private resetCaptcha(): void {
    this.turnstileToken.set('');
    if (this.widgetId) this.turnstile?.reset(this.widgetId);
  }
}

export function formatPhone(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  const split = d.length === 11 ? 7 : 6; // mobile numbers have 9 digits after the area code
  if (d.length <= split) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, split)}-${d.slice(split)}`;
}
