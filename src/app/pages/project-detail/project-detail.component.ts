import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ProjectsService } from '../../core/projects.service';
import { Project } from '../../core/project.model';
import { CategoriesService, categoryNames } from '../../core/categories.service';
import { TranslateService } from '../../core/i18n/translate.service';
import { BreadcrumbsComponent, Crumb } from '../../layout/breadcrumbs/breadcrumbs.component';

@Component({
  selector: 'app-project-detail',
  imports: [TranslatePipe, BreadcrumbsComponent],
  templateUrl: './project-detail.component.html',
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectsService = inject(ProjectsService);

  readonly project = signal<Project | null>(null);
  private readonly i18n = inject(TranslateService);
  private readonly categories = toSignal(inject(CategoriesService).list().pipe(catchError(() => of([]))), { initialValue: [] });
  readonly names = computed(() => categoryNames(this.categories(), this.i18n.currentLang()));
  readonly crumbs = signal<Crumb[]>([{ label: 'Home', link: '/' }, { label: 'Projetos', link: '/projetos' }]);

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    this.projectsService.getBySlug(slug).subscribe({
      next: (project) => {
        this.project.set(project);
        this.crumbs.update((crumbs) => [...crumbs, { label: project.titulo }]);
      },
      error: () => this.router.navigateByUrl('/404', { skipLocationChange: true }),
    });
  }
}
