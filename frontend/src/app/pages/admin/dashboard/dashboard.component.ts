import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth.service';
import { AdminService } from '../../../core/admin.service';
import { ProjectsService } from '../../../core/projects.service';
import { Project } from '../../../core/project.model';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private auth = inject(AuthService);
  private admin = inject(AdminService);
  private projectsService = inject(ProjectsService);
  private router = inject(Router);

  readonly projects = signal<Project[]>([]);
  readonly loading = signal(true);
  readonly notice = signal<{ type: 'ok' | 'error'; text: string } | null>(null);
  readonly busyId = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.projectsService.list().subscribe({
      next: (projects) => {
        this.projects.set(projects);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notice.set({ type: 'error', text: 'Não foi possível carregar os projetos. O Worker está rodando?' });
      },
    });
  }

  remove(project: Project): void {
    if (!confirm(`Excluir "${project.titulo}"? Essa ação apaga a linha na planilha e não pode ser desfeita.`)) return;

    this.busyId.set(project.id);
    this.admin.delete(project.id).subscribe({
      next: () => {
        this.busyId.set(null);
        this.projects.update((list) => list.filter((p) => p.id !== project.id));
        this.notice.set({ type: 'ok', text: `"${project.titulo}" foi excluído.` });
      },
      error: () => {
        this.busyId.set(null);
        this.notice.set({ type: 'error', text: `Não foi possível excluir "${project.titulo}".` });
      },
    });
  }

  revalidate(): void {
    this.admin.revalidate().subscribe({
      next: () => {
        this.notice.set({ type: 'ok', text: 'Cache limpo: o site já mostra o que está na planilha.' });
        this.load();
      },
      error: () => this.notice.set({ type: 'error', text: 'Não foi possível limpar o cache.' }),
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/admin/login');
  }
}
