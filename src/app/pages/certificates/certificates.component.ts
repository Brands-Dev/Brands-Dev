import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { TranslateService } from '../../core/i18n/translate.service';
import { Certificate, CertificatesService, certificateDate } from '../../core/certificates.service';
import { BreadcrumbsComponent } from '../../layout/breadcrumbs/breadcrumbs.component';

@Component({
  selector: 'app-certificates',
  imports: [TranslatePipe, BreadcrumbsComponent],
  templateUrl: './certificates.component.html',
})
export class CertificatesComponent {
  private i18n = inject(TranslateService);

  readonly crumbs = [{ label: 'Home', link: '/' }, { label: 'Certificados' }];
  /** undefined while loading, [] when empty or the API failed. */
  readonly certificates = toSignal(inject(CertificatesService).list().pipe(catchError(() => of([] as Certificate[]))));

  date(data: string): string {
    return certificateDate(data, this.i18n.currentLang());
  }

  isImage(url: string): boolean {
    return /\.(png|jpe?g|webp|gif)$/i.test(url);
  }
}
