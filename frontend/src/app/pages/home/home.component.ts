import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import Typed from 'typed.js';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ProjectsService } from '../../core/projects.service';
import { Project } from '../../core/project.model';
import { SocialLinksComponent } from '../../layout/social-links/social-links.component';
import { ParticlesBackgroundComponent } from '../../layout/particles-background/particles-background.component';

interface Skill {
  name: string;
  icon: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, TranslatePipe, SocialLinksComponent, ParticlesBackgroundComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private projectsService = inject(ProjectsService);
  private typed?: Typed;

  @ViewChild('profession') professionEl!: ElementRef<HTMLElement>;

  readonly skills: Skill[] = [
    { name: 'HTML5', icon: 'fa-brands fa-html5' },
    { name: 'CSS3', icon: 'fa-brands fa-css3-alt' },
    { name: 'JavaScript', icon: 'fa-brands fa-square-js' },
    { name: 'Sass', icon: 'fa-brands fa-sass' },
    { name: 'jQuery', icon: 'fa-solid fa-code' },
    { name: 'WordPress', icon: 'fa-brands fa-wordpress' },
    { name: 'PHP', icon: 'fa-brands fa-php' },
    { name: 'MySQL', icon: 'fa-solid fa-database' },
    { name: 'Docker', icon: 'fa-brands fa-docker' },
    { name: 'Git', icon: 'fa-brands fa-git-alt' },
    { name: 'Node.js', icon: 'fa-brands fa-node-js' },
    { name: 'Angular', icon: 'fa-brands fa-angular' },
  ];

  readonly featuredProjects = signal<Project[]>([]);

  ngOnInit(): void {
    this.projectsService.list().subscribe({
      next: (projects) => this.featuredProjects.set(projects.slice(0, 4)),
      error: () => this.featuredProjects.set([]),
    });
  }

  ngAfterViewInit(): void {
    this.typed = new Typed(this.professionEl.nativeElement, {
      strings: ['Web Developer', 'Front-End', 'Freelancer', 'Computer Technician'],
      typeSpeed: 120,
      backSpeed: 120,
      smartBackspace: true,
      loop: true,
    });
  }

  ngOnDestroy(): void {
    this.typed?.destroy();
  }
}
