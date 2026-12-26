import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ProjectsService } from '../../core/projects.service';
import { Project } from '../../core/project.model';
import { BreadcrumbsComponent } from '../../layout/breadcrumbs/breadcrumbs.component';

type ViewMode = 'list' | 'grid';

@Component({
  selector: 'app-project-list',
  imports: [RouterLink, TranslatePipe, BreadcrumbsComponent],
  templateUrl: './project-list.component.html',
})
export class ProjectListComponent implements OnInit {
  private projectsService = inject(ProjectsService);

  readonly crumbs = [{ label: 'Home', link: '/' }, { label: 'Projetos' }];

  readonly filters = [
    { value: 'all', labelKey: 'filter-all' },
    { value: 'wordpress', labelKey: 'filter-wordpress' },
    { value: 'php', labelKey: 'filter-php' },
    { value: 'bootstrap', labelKey: 'filter-bootstrap' },
    { value: 'html-css', labelKey: 'filter-html-css' },
    { value: 'angular', labelKey: 'filter-angular' },
  ];

  readonly projects = signal<Project[]>([]);
  readonly activeFilter = signal('all');
  readonly viewMode = signal<ViewMode>('list');

  readonly filteredProjects = computed(() => {
    const filter = this.activeFilter();
    const all = this.projects();
    return filter === 'all' ? all : all.filter((p) => p.categorias.includes(filter));
  });

  ngOnInit(): void {
    this.projectsService.list().subscribe({
      next: (projects) => this.projects.set(projects),
      error: () => this.projects.set([]),
    });
  }

  setFilter(value: string): void {
    this.activeFilter.set(value);
  }

  setViewMode(mode: ViewMode): void {
    this.viewMode.set(mode);
  }
}
