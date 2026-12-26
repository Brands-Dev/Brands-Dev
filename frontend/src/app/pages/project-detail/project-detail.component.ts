import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ProjectsService } from '../../core/projects.service';
import { Project } from '../../core/project.model';
import { BreadcrumbsComponent, Crumb } from '../../layout/breadcrumbs/breadcrumbs.component';
import { ArrowLinkComponent } from '../../shared/arrow-link/arrow-link.component';

@Component({
  selector: 'app-project-detail',
  imports: [TranslatePipe, BreadcrumbsComponent, ArrowLinkComponent],
  templateUrl: './project-detail.component.html',
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectsService = inject(ProjectsService);

  readonly project = signal<Project | null>(null);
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
