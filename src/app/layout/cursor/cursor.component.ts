import { Component, ElementRef, HostListener, ViewChild, inject, signal } from '@angular/core';
import { ThemeService } from '../../core/theme.service';

@Component({
  selector: 'app-cursor',
  imports: [],
  template: `
    <div
      #ring
      class="cursor hidden lg:block"
      [style.transform]="hovering() ? 'scale(1.8)' : ''"
      [style.background]="hovering() && theme.dark() ? 'var(--color-primary)' : ''"
    ></div>
    <div #dot class="cursor-dot hidden lg:block"></div>
  `,
})
export class CursorComponent {
  theme = inject(ThemeService);
  readonly hovering = signal(false);

  @ViewChild('ring', { static: true }) ring!: ElementRef<HTMLElement>;
  @ViewChild('dot', { static: true }) dot!: ElementRef<HTMLElement>;

  @HostListener('document:mousemove', ['$event'])
  onMove(event: MouseEvent): void {
    const to = { top: `${event.clientY - 20}px`, left: `${event.clientX - 20}px` };
    this.ring.nativeElement.animate(to, { duration: 500, fill: 'forwards' });
    this.dot.nativeElement.animate(to, { duration: 1, fill: 'forwards' });
  }

  @HostListener('document:mouseover', ['$event'])
  onOver(event: MouseEvent): void {
    this.hovering.set(!!(event.target as Element | null)?.closest?.('a, button'));
  }
}
