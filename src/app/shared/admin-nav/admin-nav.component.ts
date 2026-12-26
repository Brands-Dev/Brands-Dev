import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { AdminService } from '../../core/admin.service';

/** Header shared by the admin pages: title, section tabs (with unread count) and logout. */
@Component({
  selector: 'app-admin-nav',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-sm font-semibold tracking-wide text-primary uppercase">Painel administrativo</p>
        <h1 class="h1 mt-1">{{ title() }}</h1>
      </div>
      <div class="flex flex-wrap gap-3">
        <ng-content />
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
  `,
})
export class AdminNavComponent implements OnInit {
  private auth = inject(AuthService);
  private admin = inject(AdminService);
  private router = inject(Router);

  readonly title = input.required<string>();
  readonly unread = signal(0);

  readonly tabs = [
    { path: '/admin', label: 'Projetos', icon: 'ph-folders' },
    { path: '/admin/categorias', label: 'Categorias', icon: 'ph-tag' },
    { path: '/admin/mensagens', label: 'Mensagens', icon: 'ph-envelope-simple' },
  ];

  ngOnInit(): void {
    this.admin.messages().subscribe({
      next: (messages) => this.unread.set(messages.filter((m) => !m.lida).length),
      error: () => this.unread.set(0),
    });
  }

  /** Lets the messages page keep the badge in sync as it marks messages read. */
  setUnread(count: number): void {
    this.unread.set(count);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/admin/login');
  }
}
