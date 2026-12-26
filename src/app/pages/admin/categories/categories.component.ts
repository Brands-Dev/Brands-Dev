import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AdminService } from '../../../core/admin.service';
import { CategoriesService, Category } from '../../../core/categories.service';
import { ProjectsService } from '../../../core/projects.service';
import { slugify } from '../project-form/project-form.component';

@Component({
  selector: 'app-admin-categories',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './categories.component.html',
})
export class CategoriesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private admin = inject(AdminService);
  private categoriesService = inject(CategoriesService);
  private projectsService = inject(ProjectsService);

  readonly categories = signal<Category[]>([]);
  /** How many projects use each category slug. */
  readonly usage = signal<Record<string, number>>({});
  readonly loading = signal(true);
  readonly busy = signal<string | null>(null);
  readonly notice = signal<{ type: 'ok' | 'error'; text: string } | null>(null);
  private slugTouched = false;

  /** Row being dragged, and the row whose handle is pressed (only that row is draggable). */
  readonly dragging = signal<string | null>(null);
  readonly handle = signal<string | null>(null);
  private orderBeforeDrag = '';

  readonly form = this.fb.nonNullable.group({
    nomePt: ['', Validators.required],
    nomeEn: [''],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]],
  });

  ngOnInit(): void {
    this.form.controls.nomePt.valueChanges.subscribe((nome) => {
      if (!this.slugTouched) this.form.controls.slug.setValue(slugify(nome));
    });
    this.load();
    this.projectsService.list().subscribe((projects) => {
      const counts: Record<string, number> = {};
      for (const slug of projects.flatMap((p) => p.categorias)) counts[slug] = (counts[slug] ?? 0) + 1;
      this.usage.set(counts);
    });
  }

  markSlugTouched(): void {
    this.slugTouched = true;
  }

  create(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.showError('Informe o nome e um slug válido (letras minúsculas, números e hífens).');
      return;
    }

    const value = this.form.getRawValue();
    const ordem = Math.max(0, ...this.categories().map((c) => c.ordem)) + 1;
    this.busy.set('new');
    this.admin.createCategory({ ...value, nomeEn: value.nomeEn || value.nomePt, ordem }).subscribe({
      next: (category) => {
        this.busy.set(null);
        this.categories.update((list) => [...list, category]);
        this.form.reset();
        this.slugTouched = false;
        this.notice.set({ type: 'ok', text: `Categoria "${category.nomePt}" criada.` });
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(null);
        this.showError(err.error?.error ?? 'Não foi possível criar a categoria.');
      },
    });
  }

  save(category: Category): void {
    this.busy.set(category.slug);
    this.admin.updateCategory(category).subscribe({
      next: () => {
        this.busy.set(null);
        this.categories.update((list) => [...list].sort((a, b) => a.ordem - b.ordem));
        this.notice.set({ type: 'ok', text: `Categoria "${category.nomePt}" salva.` });
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(null);
        this.showError(err.error?.error ?? 'Não foi possível salvar a categoria.');
      },
    });
  }

  remove(category: Category): void {
    if (!confirm(`Excluir a categoria "${category.nomePt}"?`)) return;

    this.busy.set(category.slug);
    this.admin.deleteCategory(category.slug).subscribe({
      next: () => {
        this.busy.set(null);
        this.categories.update((list) => list.filter((c) => c.slug !== category.slug));
        this.notice.set({ type: 'ok', text: `Categoria "${category.nomePt}" excluída.` });
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(null);
        this.showError(err.error?.error ?? 'Não foi possível excluir a categoria.');
      },
    });
  }

  startDrag(event: DragEvent, slug: string): void {
    this.dragging.set(slug);
    this.orderBeforeDrag = this.order();
    event.dataTransfer?.setData('text/plain', slug);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  dragOver(event: DragEvent, target: string): void {
    const slug = this.dragging();
    if (!slug) return;
    event.preventDefault();
    if (slug !== target) this.moveTo(slug, this.categories().findIndex((c) => c.slug === target));
  }

  endDrag(): void {
    this.dragging.set(null);
    this.handle.set(null);
    this.saveOrder(this.orderBeforeDrag);
  }

  moveBy(slug: string, delta: number): void {
    const before = this.order();
    this.moveTo(slug, this.categories().findIndex((c) => c.slug === slug) + delta);
    this.saveOrder(before);
  }

  private moveTo(slug: string, index: number): void {
    this.categories.update((list) => {
      if (index < 0 || index >= list.length) return list;
      const rest = list.filter((c) => c.slug !== slug);
      rest.splice(index, 0, list.find((c) => c.slug === slug)!);
      return rest;
    });
  }

  private order(): string {
    return this.categories().map((c) => c.slug).join(',');
  }

  private saveOrder(before: string): void {
    if (this.order() === before) return;
    this.categories().forEach((category, index) => (category.ordem = index + 1));
    this.admin.reorderCategories(this.categories().map((c) => c.slug)).subscribe({
      next: () => this.notice.set({ type: 'ok', text: 'Ordem salva.' }),
      error: (err: HttpErrorResponse) => {
        this.showError(err.error?.error ?? 'Não foi possível salvar a ordem.');
        this.load();
      },
    });
  }

  private load(): void {
    this.categoriesService.list().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.showError('Não foi possível carregar as categorias.');
      },
    });
  }

  private showError(text: string): void {
    this.notice.set({ type: 'error', text });
  }
}
