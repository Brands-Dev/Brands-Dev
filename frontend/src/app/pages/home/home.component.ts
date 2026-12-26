import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ProjectsService } from '../../core/projects.service';
import { Project } from '../../core/project.model';
import { SocialLinksComponent } from '../../layout/social-links/social-links.component';

interface Skill {
  name: string;
  level: number;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, TranslatePipe, SocialLinksComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit, OnDestroy {
  private projectsService = inject(ProjectsService);

  readonly roles = ['Web Developer', 'Front-End', 'Freelancer', 'Computer Technician'];
  readonly roleIndex = signal(0);
  readonly currentRole = signal(this.roles[0]);
  private roleTimer?: ReturnType<typeof setInterval>;

  readonly skills: Skill[] = [
    { name: 'HTML5 & CSS3', level: 95 },
    { name: 'JavaScript', level: 85 },
    { name: 'Angular', level: 80 },
    { name: 'Bootstrap / Tailwind', level: 90 },
    { name: 'PHP', level: 75 },
    { name: 'WordPress', level: 85 },
  ];

  readonly featuredProjects = signal<Project[]>([]);

  ngOnInit(): void {
    this.roleTimer = setInterval(() => {
      const next = (this.roleIndex() + 1) % this.roles.length;
      this.roleIndex.set(next);
      this.currentRole.set(this.roles[next]);
    }, 2600);

    this.projectsService.list().subscribe({
      next: (projects) => this.featuredProjects.set(projects.slice(0, 4)),
      error: () => this.featuredProjects.set([]),
    });
  }

  ngOnDestroy(): void {
    if (this.roleTimer) clearInterval(this.roleTimer);
  }
}
