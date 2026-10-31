/**
 * ==============================================================================
 * CLOUDFLARE D1 DATA ACCESS LAYER — CATEGORIES
 * ==============================================================================
 */

import { db } from './client';
import { Category } from '../types';
import { SEED_CATEGORIES } from '../seed-data';

/**
 * Retrieves all categories ordered by display order.
 * Queries Cloudflare D1 directly; falls back to seed data if remote table is uninitialized.
 */
export async function getCategories(): Promise<Category[]> {
  try {
    const res = await db.prepare('SELECT * FROM categories ORDER BY display_order ASC').all<Category>();
    if (res.success && res.results && res.results.length > 0) {
      return res.results;
    }
  } catch (err) {
    console.warn('[D1 Categories Warning]:', err);
  }
  return SEED_CATEGORIES;
}

/**
 * Retrieves all categories along with their live product counts for the Admin Panel.
 */
export async function getCategoriesWithCounts(): Promise<(Category & { product_count: number })[]> {
  try {
    const res = await db.prepare(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      GROUP BY c.id
      ORDER BY c.display_order ASC
    `).all<Category & { product_count: number }>();
    if (res.success && res.results && res.results.length > 0) {
      return res.results;
    }
  } catch (err) {
    console.warn('[D1 Categories With Counts Warning]:', err);
  }
  return SEED_CATEGORIES.map(c => ({ ...c, product_count: 0 }));
}

/**
 * Updates a category in Cloudflare D1 from the Admin Panel.
 */
export async function saveCategoryAdmin(cat: Partial<Category>): Promise<boolean> {
  if (!cat.id) return false;
  try {
    await db.prepare(`
      UPDATE categories
      SET name = COALESCE(?, name),
          slug = COALESCE(?, slug),
          description = COALESCE(?, description),
          image_url = COALESCE(?, image_url),
          display_order = COALESCE(?, display_order)
      WHERE id = ?
    `).bind(
      cat.name || null,
      cat.slug || null,
      cat.description || null,
      cat.image_url || null,
      cat.display_order ?? null,
      cat.id
    ).run();
    return true;
  } catch (err) {
    console.error('[D1 Save Category Admin Error]:', err);
    return false;
  }
}
