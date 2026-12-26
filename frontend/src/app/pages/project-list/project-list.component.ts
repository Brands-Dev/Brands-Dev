import { Component, OnInit, inject, signal } from '@angular/core';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ProjectsService } from '../../core/projects.service';
import { Project } from '../../core/project.model';
import { BreadcrumbsComponent } from '../../layout/breadcrumbs/breadcrumbs.component';
import {
  ProjectShowcaseComponent,
  ShowcaseMode,
} from '../../shared/project-showcase/project-showcase.component';

@Component({
  selector: 'app-project-list',
  imports: [TranslatePipe, BreadcrumbsComponent, ProjectShowcaseComponent],
  templateUrl: './project-list.component.html',
})
export class ProjectListComponent implements OnInit {
  private projectsService = inject(ProjectsService);

  readonly crumbs = [{ label: 'Home', link: '/' }, { label: 'Projetos' }];

  readonly filters = [
    { value: '*', labelKey: 'filter-all' },
    { value: '.wordpress', labelKey: 'filter-wordpress' },
    { value: '.php', labelKey: 'filter-php' },
    { value: '.bootstrap', labelKey: 'filter-bootstrap' },
    { value: '.html-css', labelKey: 'filter-html-css' },
    { value: '.angular', labelKey: 'filter-angular' },
  ];

  readonly projects = signal<Project[]>([]);
  readonly activeFilter = signal('*');
  readonly viewMode = signal<ShowcaseMode>('list');

  ngOnInit(): void {
    this.projectsService.list().subscribe({
      next: (projects) => this.projects.set(projects),
      error: () => this.projects.set([]),
    });
  }
}
