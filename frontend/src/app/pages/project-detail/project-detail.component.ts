import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ProjectsService } from '../../core/projects.service';
import { Project } from '../../core/project.model';

@Component({
  selector: 'app-project-detail',
  imports: [TranslatePipe],
  templateUrl: './project-detail.component.html',
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectsService = inject(ProjectsService);

  readonly project = signal<Project | null>(null);

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    this.projectsService.getBySlug(slug).subscribe({
      next: (project) => this.project.set(project),
      error: () => this.router.navigateByUrl('/404', { skipLocationChange: true }),
    });
  }
}
