import { Component, ElementRef, HostListener, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { TranslateService } from '../../core/i18n/translate.service';
import { ProjectsService } from '../../core/projects.service';
import { CategoriesService, Category, categoryLabel } from '../../core/categories.service';
import { Project } from '../../core/project.model';
import { BreadcrumbsComponent } from '../../layout/breadcrumbs/breadcrumbs.component';
import { SelectComponent } from '../../shared/select/select.component';
import {
  ProjectShowcaseComponent,
  ShowcaseMode,
} from '../../shared/project-showcase/project-showcase.component';

const VISIBLE_FILTERS = 5;

@Component({
  selector: 'app-project-list',
  imports: [TranslatePipe, BreadcrumbsComponent, ProjectShowcaseComponent, SelectComponent],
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

  readonly moreOpen = signal(false);
  private readonly more = viewChild<ElementRef<HTMLElement>>('more');

  /** "All" plus every category (admin order) that at least one project uses, with its project count. */
  readonly filters = computed(() => {
    const projects = this.projects();
    const lang = this.i18n.currentLang();
    return [
      { value: '*', label: this.i18n.translate('filter-all'), count: projects.length },
      ...this.categories()
        .map((c) => ({ value: `.${c.slug}`, label: categoryLabel(c, lang), count: projects.filter((p) => p.categorias.includes(c.slug)).length }))
        .filter((f) => f.count > 0),
    ];
  });
  /** "All" + the first categories stay visible; reorder categories in the admin to choose them. */
  readonly visibleFilters = computed(() => this.filters().slice(0, VISIBLE_FILTERS + 1));
  readonly moreFilters = computed(() => this.filters().slice(VISIBLE_FILTERS + 1));
  readonly activeInMore = computed(() => this.moreFilters().find((f) => f.value === this.activeFilter()));
  readonly moreQuery = signal('');
  readonly shownMoreFilters = computed(() => {
    const query = this.moreQuery().trim().toLowerCase();
    return query ? this.moreFilters().filter((f) => f.label.toLowerCase().includes(query)) : this.moreFilters();
  });

  select(value: string): void {
    this.activeFilter.set(value);
    this.moreOpen.set(false);
    this.moreQuery.set('');
  }

  @HostListener('document:click', ['$event'])
  closeMoreOnOutsideClick(event: MouseEvent): void {
    if (this.moreOpen() && !this.more()?.nativeElement.contains(event.target as Node)) this.moreOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  closeMore(): void {
    this.moreOpen.set(false);
  }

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
