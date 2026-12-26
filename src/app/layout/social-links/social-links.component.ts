import { Component } from '@angular/core';
import { SOCIAL_LINKS } from '../../core/social-links';

@Component({
  selector: 'app-social-links',
  imports: [],
  templateUrl: './social-links.component.html',
})
export class SocialLinksComponent {
  readonly socials = SOCIAL_LINKS;
}
