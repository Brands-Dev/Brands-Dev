import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SITE_INFO } from '../../core/site-info';
import Typed from 'typed.js';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ProjectsService } from '../../core/projects.service';
import { Project } from '../../core/project.model';
import { SocialLinksComponent } from '../../layout/social-links/social-links.component';
import { ParticlesBackgroundComponent } from '../../layout/particles-background/particles-background.component';
import { ArrowLinkComponent } from '../../shared/arrow-link/arrow-link.component';
import { ProjectShowcaseComponent } from '../../shared/project-showcase/project-showcase.component';
import { WowDirective } from '../../shared/wow.directive';

interface Skill {
  name: string;
  icon: string;
  level: string;
}

@Component({
  selector: 'app-home',
  imports: [
    RouterLink,
    TranslatePipe,
    SocialLinksComponent,
    ParticlesBackgroundComponent,
    ArrowLinkComponent,
    ProjectShowcaseComponent,
    WowDirective,
  ],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private projectsService = inject(ProjectsService);
  private typed?: Typed;
  readonly info = SITE_INFO;

  /** Age computed by the API from a secret birth date (null hides the row). */
  readonly age = toSignal(
    inject(HttpClient)
      .get<{ idade: number | null }>(`${environment.apiBaseUrl}/api/config`)
      .pipe(map((config) => config.idade), catchError(() => of(null))),
    { initialValue: null },
  );

  @ViewChild('profession') professionEl!: ElementRef<HTMLElement>;

  // Same names, icons and levels as the live site's skills table.
  readonly skills: Skill[] = [
    { name: 'Html', icon: 'icon-html5', level: '80%' },
    { name: 'Css', icon: 'icon-css3', level: '78%' },
    { name: 'JavaScript', icon: 'icon-javascript', level: '53%' },
    { name: 'Sass', icon: 'icon-sass', level: '74%' },
    { name: 'jQuery', icon: 'icon-jquery', level: '47%' },
    { name: 'WordPress', icon: 'icon-wordpress', level: '86%' },
    { name: 'Php', icon: 'icon-php', level: '68%' },
    { name: 'MySQL', icon: 'icon-mysql', level: '60%' },
    { name: 'Docker', icon: 'icon-docker', level: '8%' },
    { name: 'Git', icon: 'icon-git', level: '64%' },
    { name: 'NodeJS', icon: 'icon-node-dot-js', level: '18%' },
    { name: 'Angular', icon: 'icon-angular-icon', level: '40%' },
  ];

  readonly hoveredLevel = signal<string | null>(null);
  readonly scrolled = signal(false);
  readonly featuredProjects = signal<Project[]>([]);

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set(window.scrollY > 50);
  }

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
