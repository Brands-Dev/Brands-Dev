import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { AdminService, ProjectInput } from '../../../core/admin.service';
import { ProjectsService } from '../../../core/projects.service';

/** The category classes the public projects filter understands. */
export const CATEGORIES = [
  { value: 'wordpress', label: 'WordPress' },
  { value: 'php', label: 'PHP' },
  { value: 'bootstrap', label: 'Bootstrap' },
  { value: 'html-css', label: 'HTML5 e CSS3' },
  { value: 'angular', label: 'Angular' },
];

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

@Component({
  selector: 'app-project-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './project-form.component.html',
})
export class ProjectFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private admin = inject(AdminService);
  private projectsService = inject(ProjectsService);

  readonly categories = CATEGORIES;
  readonly id = this.route.snapshot.paramMap.get('id');
  readonly isEdit = !!this.id;

  readonly loading = signal(this.isEdit);
  readonly saving = signal(false);
  readonly uploading = signal<'image' | 'content' | null>(null);
  readonly error = signal('');
  private slugTouched = this.isEdit;

  readonly form = this.fb.nonNullable.group({
    titulo: ['', Validators.required],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]],
    ano: [String(new Date().getFullYear())],
    tipoServico: ['Front-End'],
    tecnologiaPrincipal: [''],
    categorias: [[] as string[]],
    linkProjeto: [''],
    destaque: [false],
    descricao: [''],
    imagemThumbnailUrl: [''],
    conteudo: [''],
  });

  readonly conteudo = toSignal(this.form.controls.conteudo.valueChanges, { initialValue: '' });
  readonly imageUrl = toSignal(this.form.controls.imagemThumbnailUrl.valueChanges, { initialValue: '' });

  ngOnInit(): void {
    this.form.controls.titulo.valueChanges.subscribe((titulo) => {
      if (!this.slugTouched) this.form.controls.slug.setValue(slugify(titulo));
    });

    if (!this.isEdit) return;

    this.projectsService.list().subscribe({
      next: (projects) => {
        const project = projects.find((p) => p.id === this.id);
        this.loading.set(false);
        if (!project) {
          this.error.set('Projeto não encontrado. Ele pode ter sido excluído na planilha.');
          return;
        }
        this.form.patchValue({ ...project });
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Não foi possível carregar o projeto.');
      },
    });
  }

  markSlugTouched(): void {
    this.slugTouched = true;
  }

  toggleCategory(value: string): void {
    const current = this.form.controls.categorias.value;
    this.form.controls.categorias.setValue(
      current.includes(value) ? current.filter((c) => c !== value) : [...current, value],
    );
  }

  uploadImage(event: Event): void {
    this.upload(event, 'image', (url) => this.form.controls.imagemThumbnailUrl.setValue(url));
  }

  /** Uploads an image and appends it to the HTML content (e.g. the full-page screenshot). */
  uploadIntoContent(event: Event): void {
    this.upload(event, 'content', (url) => {
      const current = this.form.controls.conteudo.value.trimEnd();
      this.form.controls.conteudo.setValue(`${current}${current ? '\n' : ''}<p><img src="${url}" alt=""></p>`);
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Preencha o título e um slug válido (letras minúsculas, números e hífens).');
      return;
    }

    const value = this.form.getRawValue();
    // One image is used everywhere (list preview, cards), like the original thumbnail.
    const payload: ProjectInput = { ...value, imagemCapaUrl: value.imagemThumbnailUrl, descricaoCurta: '' };

    this.saving.set(true);
    this.error.set('');
    const request = this.isEdit ? this.admin.update(this.id!, payload) : this.admin.create(payload);

    request.subscribe({
      next: () => this.router.navigateByUrl('/admin'),
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(err.error?.error ?? 'Não foi possível salvar o projeto.');
      },
    });
  }

  private upload(event: Event, target: 'image' | 'content', done: (url: string) => void): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    this.uploading.set(target);
    this.error.set('');
    this.admin.upload(file).subscribe({
      next: ({ url }) => {
        this.uploading.set(null);
        done(url);
      },
      error: (err: HttpErrorResponse) => {
        this.uploading.set(null);
        this.error.set(err.error?.error ?? 'Falha no upload.');
      },
    });
  }
}
