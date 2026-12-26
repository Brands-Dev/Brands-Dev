import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ParticlesBackgroundComponent } from '../../layout/particles-background/particles-background.component';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, TranslatePipe, ParticlesBackgroundComponent],
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent {}
