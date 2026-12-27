import { Component } from '@angular/core';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { BreadcrumbsComponent } from '../../layout/breadcrumbs/breadcrumbs.component';

interface TimelineItem {
  titleKey: string;
  dateKey: string;
  descKey: string;
  extraKey?: string;
}

@Component({
  selector: 'app-about',
  imports: [TranslatePipe, BreadcrumbsComponent],
  templateUrl: './about.component.html',
})
export class AboutComponent {
  readonly crumbs = [{ label: 'Home', link: '/' }, { label: 'Quem Sou' }];

  readonly qualificationsLeft = [
    'page-why-list-1',
    'page-why-list-2',
    'page-why-list-3',
    'page-why-list-4',
    'page-why-list-5',
  ];

  readonly qualificationsRight = [
    'page-why-list-6',
    'page-why-list-7',
    'page-why-list-8',
    'page-why-list-9',
    'page-why-list-10',
  ];

  // Newest first.
  readonly timeline: TimelineItem[] = [
    { titleKey: 'page-why-current', dateKey: 'page-why-current-year', descKey: 'page-why-current-description' },
    { titleKey: 'page-why-2025', dateKey: 'page-why-2025-date', descKey: 'page-why-2025-description' },
    {
      titleKey: 'page-why-new-journey',
      dateKey: 'page-why-new-journey-date',
      descKey: 'page-why-new-journey-description',
    },
    {
      titleKey: 'page-why-graduation',
      dateKey: 'page-why-graduation-date',
      descKey: 'page-why-graduation-description',
      extraKey: 'page-why-graduation-degree',
    },
    {
      titleKey: 'page-why-start-courses',
      dateKey: 'page-why-start-courses-date',
      descKey: 'page-why-start-courses-description',
    },
    {
      titleKey: 'page-why-entering-market',
      dateKey: 'page-why-entering-market-date',
      descKey: 'page-why-entering-market-description',
      extraKey: 'page-why-entering-market-company',
    },
    {
      titleKey: 'page-why-start-college',
      dateKey: 'page-why-start-college-date',
      descKey: 'page-why-start-college-description',
      extraKey: 'page-why-start-college-degree',
    },
  ];
}
