import { Component, computed, inject, OnInit, signal } from '@angular/core';
import type { ISourceOptions } from '@tsparticles/engine';
import { NgxParticlesModule, NgParticlesService } from '@tsparticles/angular';
import { loadSlim } from '@tsparticles/slim';
import { ThemeService } from '../../core/theme.service';

@Component({
  selector: 'app-particles-background',
  imports: [NgxParticlesModule],
  templateUrl: './particles-background.component.html',
})
export class ParticlesBackgroundComponent implements OnInit {
  private particlesService = inject(NgParticlesService);
  private theme = inject(ThemeService);

  readonly ready = signal(false);

  readonly options = computed<ISourceOptions>(() => {
    const dark = this.theme.dark();
    return {
      fullScreen: { enable: false },
      background: { color: 'transparent' },
      fpsLimit: 60,
      particles: {
        move: { enable: true, speed: { min: 0.1, max: 1 } },
        // tsParticles v4 moved the particle colour from `color` to `paint.color`.
        paint: { color: { value: dark ? '#ffffff' : '#326273' } },
        opacity: { value: { min: 0.3, max: 0.7 } },
        size: { value: { min: 1, max: 3 } },
        number: { value: 80 },
      },
      interactivity: {
        events: {
          onClick: { enable: true, mode: 'push' },
          onHover: { enable: true, mode: 'bubble' },
        },
        modes: {
          bubble: { distance: 100, opacity: 0, size: 0 },
          push: { quantity: 10 },
          repulse: { distance: 100 },
        },
      },
    };
  });

  ngOnInit(): void {
    this.particlesService.init(async (engine) => {
      await loadSlim(engine);
    }).then(() => this.ready.set(true));
  }
}
