import { Component, DestroyRef, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { AdminService } from '../../core/admin.service';
import { adminTabIndex } from '../../core/admin-tabs';

/**
 * Admin layout: title, section tabs (with unread count) and logout stay put while the
 * tab content below slides in from the side of the tab that was picked.
 */
@Component({
  selector: 'app-admin-nav',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <section class="pt-40 pb-20">
      <div class="container">
        <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="text-sm font-semibold tracking-wide text-primary uppercase">Painel administrativo</p>
            <h1 class="h1 mt-1">{{ tabs[active()].label }}</h1>
          </div>
          <div class="flex flex-wrap gap-3">
            @if (active() === 0) {
              <a routerLink="/admin/projetos/novo" class="admin-btn admin-btn--primary">
                <i class="ph ph-plus"></i> Novo projeto
              </a>
            }
            <button type="button" (click)="logout()" class="admin-btn admin-btn--ghost">
              <i class="ph ph-sign-out"></i> Sair
            </button>
          </div>
        </div>

        <nav class="mt-6 flex gap-1 border-b border-black/10 dark:border-white/10">
          @for (tab of tabs; track tab.path) {
            <a
              [routerLink]="tab.path"
              routerLinkActive="border-primary! text-primary"
              [routerLinkActiveOptions]="{ exact: true }"
              class="-mb-px flex items-center gap-2 border-b-2 border-transparent px-4 py-2.5 font-semibold transition-colors hover:text-primary"
            >
              <i class="ph" [class]="tab.icon"></i> {{ tab.label }}
              @if (tab.path === '/admin/mensagens' && unread() > 0) {
                <span class="rounded-full bg-primary px-2 py-0.5 text-xs text-white">{{ unread() }}</span>
              }
            </a>
          }
        </nav>

        <div class="overflow-x-clip">
          <div #content>
            <router-outlet />
          </div>
        </div>
      </div>
    </section>
  `,
})
export class AdminNavComponent implements OnInit {
  private auth = inject(AuthService);
  private admin = inject(AdminService);
  private router = inject(Router);
  private content = viewChild.required<ElementRef<HTMLElement>>('content');

  readonly tabs = [
    { path: '/admin', label: 'Projetos', icon: 'ph-folders' },
    { path: '/admin/categorias', label: 'Categorias', icon: 'ph-tag' },
    { path: '/admin/certificados', label: 'Certificados', icon: 'ph-certificate' },
    { path: '/admin/mensagens', label: 'Mensagens', icon: 'ph-envelope-simple' },
  ];

  private readonly url = signal(this.router.url);
  readonly active = computed(() => Math.max(0, adminTabIndex(this.url())));
  readonly unread = this.admin.unread;

  constructor() {
    const subscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        const from = adminTabIndex(this.url());
        const to = adminTabIndex(event.urlAfterRedirects);
        this.url.set(event.urlAfterRedirects);
        if (from >= 0 && to >= 0 && to !== from) this.slide(to > from ? 1 : -1);
      });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  ngOnInit(): void {
    this.admin.messages().subscribe({
      next: (messages) => this.unread.set(messages.filter((m) => !m.lida).length),
      error: () => this.unread.set(0),
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/admin/login');
  }

  private slide(direction: 1 | -1): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.content().nativeElement.animate(
      [
        { transform: `translateX(${direction * 48}px)`, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
    );
  }
}
