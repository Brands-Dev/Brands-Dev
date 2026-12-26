import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../core/admin.service';
import { ProjectsService } from '../../../core/projects.service';
import { Project } from '../../../core/project.model';
import { AdminNavComponent } from '../../../shared/admin-nav/admin-nav.component';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, AdminNavComponent],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private admin = inject(AdminService);
  private projectsService = inject(ProjectsService);

  readonly projects = signal<Project[]>([]);
  readonly loading = signal(true);
  readonly notice = signal<{ type: 'ok' | 'error'; text: string } | null>(null);
  readonly busyId = signal<string | null>(null);

  ngOnInit(): void {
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
    if (!confirm(`Excluir "${project.titulo}"? Essa ação não pode ser desfeita.`)) return;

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
}
