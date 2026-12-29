import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import Isotope from 'isotope-layout';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Project } from '../../core/project.model';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { CategoriesService, categoryNames } from '../../core/categories.service';
import { TranslateService } from '../../core/i18n/translate.service';

export type ShowcaseMode = 'list' | 'grid';

const LG_QUERY = '(min-width: 992px)';

@Component({
  selector: 'app-project-showcase',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './project-showcase.component.html',
})
export class ProjectShowcaseComponent {
  readonly projects = input.required<Project[]>();
  private readonly i18n = inject(TranslateService);
  private readonly categories = toSignal(inject(CategoriesService).list().pipe(catchError(() => of([]))), { initialValue: [] });
  /** Category names as registered in the admin, in the current language. */
  readonly names = computed(() => categoryNames(this.categories(), this.i18n.currentLang()));
  readonly mode = input<ShowcaseMode>('list');
  /** Isotope filter selector: '*' or a category class such as '.wordpress'. */
  readonly filter = input('*');

  private readonly media = window.matchMedia(LG_QUERY);
  private readonly isLg = signal(this.media.matches);
  // Like the original, the list (and its hover preview) only exists on large screens.
  readonly effectiveMode = computed<ShowcaseMode>(() => (this.isLg() ? this.mode() : 'grid'));

  readonly previewImage = signal('/img/home.webp');
  readonly previewTop = signal(0);
  readonly previewLeft = signal(0);

  private readonly grid = viewChild<ElementRef<HTMLElement>>('grid');
  private isotope?: Isotope;

  constructor() {
    const onMedia = (event: MediaQueryListEvent) => this.isLg.set(event.matches);
    this.media.addEventListener('change', onMedia);
    inject(DestroyRef).onDestroy(() => {
      this.media.removeEventListener('change', onMedia);
      this.isotope?.destroy();
    });

    // Re-lay out whenever the rendered items or the layout change.
    effect(() => {
      this.projects();
      const mode = this.effectiveMode();
      const element = this.grid()?.nativeElement;
      setTimeout(() => this.layout(element, mode));
    });

    effect(() => {
      const filter = this.filter();
      this.isotope?.arrange({ filter });
    });
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    this.previewTop.set(event.clientY - 150);
    this.previewLeft.set(event.clientX - 230);
  }

  firstWord(title: string): string {
    return title.split(' ')[0];
  }

  categoryClasses(project: Project): string {
    return project.categorias.join(' ');
  }

  private layout(element: HTMLElement | undefined, mode: ShowcaseMode): void {
    this.isotope?.destroy();
    this.isotope = undefined;
    if (!element) return;

    this.isotope = new Isotope(element, {
      itemSelector: '.js-project-item',
      layoutMode: mode === 'list' ? 'vertical' : 'fitRows',
      filter: this.filter(),
    });

    // Card images load after layout; re-measure once they have their real size.
    element.querySelectorAll('img').forEach((img) => {
      if (!img.complete) img.addEventListener('load', () => this.isotope?.layout(), { once: true });
    });
  }
}
