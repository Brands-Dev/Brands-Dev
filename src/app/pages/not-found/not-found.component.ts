import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ParticlesBackgroundComponent } from '../../layout/particles-background/particles-background.component';
import { ArrowLinkComponent } from '../../shared/arrow-link/arrow-link.component';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, TranslatePipe, ParticlesBackgroundComponent, ArrowLinkComponent],
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent {}
