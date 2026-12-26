import { Component, input } from '@angular/core';
import { SOCIAL_LINKS } from '../../core/social-links';

@Component({
  selector: 'app-social-links',
  imports: [],
  templateUrl: './social-links.component.html',
})
export class SocialLinksComponent {
  readonly size = input<'sm' | 'md'>('md');
  readonly socials = SOCIAL_LINKS;
}
