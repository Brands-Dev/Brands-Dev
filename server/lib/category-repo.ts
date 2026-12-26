import type { Env } from '../types';

export interface Category {
  slug: string;
  nomePt: string;
  nomeEn: string;
  ordem: number;
}

interface CategoryRow {
  slug: string;
  nome_pt: string;
  nome_en: string;
  ordem: number;
}

const toCategory = (row: CategoryRow): Category => ({
  slug: row.slug,
  nomePt: row.nome_pt,
  nomeEn: row.nome_en,
  ordem: row.ordem,
});

export async function listCategories(env: Env): Promise<Category[]> {
  const { results } = await env.DB.prepare('SELECT * FROM categories ORDER BY ordem, nome_pt').all<CategoryRow>();
  return results.map(toCategory);
}

export async function categoryExists(env: Env, slug: string): Promise<boolean> {
  return (await env.DB.prepare('SELECT 1 FROM categories WHERE slug = ?').bind(slug).first()) !== null;
}

export async function createCategory(env: Env, category: Category): Promise<void> {
  await env.DB.prepare('INSERT INTO categories (slug, nome_pt, nome_en, ordem) VALUES (?, ?, ?, ?)')
    .bind(category.slug, category.nomePt, category.nomeEn, category.ordem)
    .run();
}

/** The slug can't change: it is what projects reference and what the filter uses. */
export async function updateCategory(env: Env, category: Category): Promise<boolean> {
  const result = await env.DB.prepare('UPDATE categories SET nome_pt = ?, nome_en = ?, ordem = ? WHERE slug = ?')
    .bind(category.nomePt, category.nomeEn, category.ordem, category.slug)
    .run();
  return result.meta.changes > 0;
}

/** How many projects still use the category. */
/** Saves the given order: the first slug gets ordem 1, the next 2, and so on. */
export async function reorderCategories(env: Env, slugs: string[]): Promise<void> {
  const statement = env.DB.prepare('UPDATE categories SET ordem = ? WHERE slug = ?');
  await env.DB.batch(slugs.map((slug, index) => statement.bind(index + 1, slug)));
}

export async function categoryUsage(env: Env, slug: string): Promise<number> {
  const row = await env.DB.prepare(
    'SELECT COUNT(*) AS total FROM projects WHERE EXISTS (SELECT 1 FROM json_each(projects.categorias) WHERE value = ?)',
  )
    .bind(slug)
    .first<{ total: number }>();
  return row?.total ?? 0;
}

export async function deleteCategory(env: Env, slug: string): Promise<boolean> {
  const result = await env.DB.prepare('DELETE FROM categories WHERE slug = ?').bind(slug).run();
  return result.meta.changes > 0;
}
