import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';

/**
 * WOW.js replacement: keeps the element hidden until it scrolls into view, then plays
 * the animate.css entrance, e.g. `appWow="fadeInUp" wowDuration=".8s" wowDelay=".5s"`.
 */
@Directive({ selector: '[appWow]' })
export class WowDirective implements OnInit, OnDestroy {
  readonly appWow = input.required<string>();
  readonly wowDuration = input<string>();
  readonly wowDelay = input<string>();

  private readonly el: HTMLElement = inject(ElementRef).nativeElement;
  private observer?: IntersectionObserver;

  ngOnInit(): void {
    this.el.style.visibility = 'hidden';

    this.observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      this.observer?.disconnect();
      this.play();
    });
    this.observer.observe(this.el);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private play(): void {
    const classes = ['animated', this.appWow()];
    const duration = this.wowDuration();
    const delay = this.wowDelay();

    if (duration) this.el.style.setProperty('--animate-duration', duration);
    if (delay) this.el.style.animationDelay = delay;
    this.el.style.visibility = 'visible';
    this.el.classList.add(...classes);

    // animate.css keeps the final transform (fill-mode: both); drop it afterwards so the
    // element stops being a containing block for fixed children like the project preview.
    const onEnd = (event: AnimationEvent) => {
      if (event.target !== this.el) return; // ignore animations bubbling up from children
      this.el.removeEventListener('animationend', onEnd);
      this.el.classList.remove(...classes);
      this.el.style.animationDelay = '';
    };
    this.el.addEventListener('animationend', onEnd);
  }
}
