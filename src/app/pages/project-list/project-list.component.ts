import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { TranslateService } from '../../core/i18n/translate.service';
import { ProjectsService } from '../../core/projects.service';
import { CategoriesService, Category, categoryLabel } from '../../core/categories.service';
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
  private categoriesService = inject(CategoriesService);
  private i18n = inject(TranslateService);

  readonly crumbs = [{ label: 'Home', link: '/' }, { label: 'Projetos' }];

  readonly projects = signal<Project[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly activeFilter = signal('*');
  readonly viewMode = signal<ShowcaseMode>('list');

  /** Picks a filter and, in the scrollable mobile row, brings its button into view. */
  selectFilter(value: string, event: Event): void {
    this.activeFilter.set(value);
    (event.currentTarget as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }

  /** "All" plus every category (from the admin) that at least one project uses. */
  readonly filters = computed(() => {
    const used = new Set(this.projects().flatMap((p) => p.categorias));
    const lang = this.i18n.currentLang();
    return [
      { value: '*', label: this.i18n.translate('filter-all') },
      ...this.categories()
        .filter((c) => used.has(c.slug))
        .map((c) => ({ value: `.${c.slug}`, label: categoryLabel(c, lang) })),
    ];
  });

  ngOnInit(): void {
    this.projectsService.list().subscribe({
      next: (projects) => this.projects.set(projects),
      error: () => this.projects.set([]),
    });
    this.categoriesService.list().subscribe({
      next: (categories) => this.categories.set(categories),
      error: () => this.categories.set([]),
    });
  }
}
