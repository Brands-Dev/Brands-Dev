import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AdminService } from '../../../core/admin.service';
import { Certificate, CertificatesService, certificateDate } from '../../../core/certificates.service';

@Component({
  selector: 'app-admin-certificates',
  imports: [ReactiveFormsModule],
  templateUrl: './certificates.component.html',
})
export class AdminCertificatesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private admin = inject(AdminService);
  private certificatesService = inject(CertificatesService);

  readonly certificates = signal<Certificate[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly uploading = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly notice = signal<{ type: 'ok' | 'error'; text: string } | null>(null);
  readonly date = (data: string) => certificateDate(data, 'pt');

  readonly form = this.fb.nonNullable.group({
    titulo: ['', Validators.required],
    instituicao: ['', Validators.required],
    data: [''],
    cargaHoraria: [''],
    linkValidacao: [''],
    arquivoUrl: [''],
  });

  ngOnInit(): void {
    this.certificatesService.list().subscribe({
      next: (list) => {
        this.certificates.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notice.set({ type: 'error', text: 'Não foi possível carregar os certificados.' });
      },
    });
  }

  edit(certificate: Certificate): void {
    this.editingId.set(certificate.id);
    this.form.setValue({
      titulo: certificate.titulo,
      instituicao: certificate.instituicao,
      data: certificate.data,
      cargaHoraria: certificate.cargaHoraria,
      linkValidacao: certificate.linkValidacao,
      arquivoUrl: certificate.arquivoUrl,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancel(): void {
    this.editingId.set(null);
    this.form.reset();
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notice.set({ type: 'error', text: 'Informe o nome do curso e a instituição.' });
      return;
    }
    const value = this.form.getRawValue();
    const id = this.editingId();
    this.saving.set(true);
    const request = id ? this.admin.updateCertificate({ ...value, id }) : this.admin.createCertificate(value);
    request.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.certificates.update((list) =>
          [...list.filter((c) => c.id !== saved.id), saved].sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id),
        );
        this.notice.set({ type: 'ok', text: `Certificado "${saved.titulo}" ${id ? 'salvo' : 'criado'}.` });
        this.cancel();
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.notice.set({ type: 'error', text: err.error?.error ?? 'Não foi possível salvar o certificado.' });
      },
    });
  }

  remove(certificate: Certificate): void {
    if (!confirm(`Excluir o certificado "${certificate.titulo}"?`)) return;
    this.admin.deleteCertificate(certificate.id).subscribe({
      next: () => {
        this.certificates.update((list) => list.filter((c) => c.id !== certificate.id));
        if (this.editingId() === certificate.id) this.cancel();
        this.notice.set({ type: 'ok', text: `Certificado "${certificate.titulo}" excluído.` });
      },
      error: () => this.notice.set({ type: 'error', text: 'Não foi possível excluir o certificado.' }),
    });
  }

  upload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.uploading.set(true);
    this.admin.upload(file).subscribe({
      next: ({ url }) => {
        this.uploading.set(false);
        this.form.controls.arquivoUrl.setValue(url);
      },
      error: (err: HttpErrorResponse) => {
        this.uploading.set(false);
        this.notice.set({ type: 'error', text: err.error?.error ?? 'Não foi possível enviar o arquivo.' });
      },
    });
  }
}
