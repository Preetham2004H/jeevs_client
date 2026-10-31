'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Tag,
  Edit2,
  ExternalLink,
  RefreshCw,
  Check,
  X,
  Upload,
  AlertCircle,
  Eye,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { Category } from '@/lib/types';
import { useToast } from '@/context/toast-context';
import { R2ImageUploader } from '@/components/admin/r2-image-uploader';

interface CategoryWithCount extends Category {
  product_count?: number;
}

export default function AdminCategoriesPage() {
  const { success, error } = useToast();
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCategory, setEditingCategory] = useState<CategoryWithCount | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/categories?t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setCategories(data.categories || []);
      } else {
        error('Load Error', data.message || 'Failed to load categories');
      }
    } catch {
      error('Connection Error', 'Could not fetch category list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openEditModal = (cat: CategoryWithCount) => {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setImageUrl(cat.image_url || '');
    setDisplayOrder(cat.display_order || 1);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    if (!name.trim() || !imageUrl.trim()) {
      error('Validation', 'Name and Image URL are required');
      return;
    }

    setSubmitting(true);
    try {
      const payload: Partial<Category> = {
        id: editingCategory.id,
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        image_url: imageUrl.trim(),
        display_order: displayOrder,
      };

      const res = await fetch('/api/admin/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        success('Category Updated', `${name} updated successfully.`);
        setEditingCategory(null);
        fetchCategories();
      } else {
        error('Update Failed', data.message || 'Could not update category');
      }
    } catch {
      error('Error', 'Failed to connect to server');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 font-bold">
            Taxonomy Management
          </span>
          <h1 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight text-black mt-1">
            Category Master
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-light">
            Manage the 4 primary store categories, customer-facing images, and descriptions.
          </p>
        </div>

        <button
          onClick={fetchCategories}
          disabled={loading}
          className="px-3.5 py-2 border border-zinc-300 hover:border-black text-zinc-700 hover:text-black text-xs uppercase tracking-wider flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-zinc-50 border border-zinc-200 p-4 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-black shrink-0 mt-0.5" />
        <div className="text-xs text-zinc-700 space-y-1">
          <p className="font-bold uppercase tracking-wider text-black">
            Standardized 4-Category Architecture
          </p>
          <p className="text-zinc-500 leading-relaxed font-light">
            The store navigation, mobile drawer, footer, and circular collection cards are strictly standardized to these 4 silhouettes:
            <strong className="text-black font-semibold"> T-Shirts</strong>,{' '}
            <strong className="text-black font-semibold">Oversized T-Shirts</strong>,{' '}
            <strong className="text-black font-semibold">Plain T-Shirts</strong>, and{' '}
            <strong className="text-black font-semibold">Plain Oversized T-Shirts</strong>.
            Click &quot;Edit Details&quot; below to update card photos or descriptions anytime.
          </p>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className="bg-white border border-zinc-200 hover:border-black transition-all p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-4">
                  {/* Category Image Circle */}
                  <div className="relative w-16 h-16 rounded-full overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0">
                    <Image
                      src={cat.image_url || '/products/tee_white.jpg'}
                      alt={cat.name}
                      fill
                      className="object-cover object-center"
                      sizes="64px"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                      Rank #{cat.display_order ?? idx + 1} • {cat.id}
                    </span>
                    <h3 className="font-sans text-base font-bold text-black uppercase tracking-wide mt-0.5">
                      {cat.name}
                    </h3>
                    <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-mono bg-zinc-100 text-zinc-700">
                      /collections/{cat.slug}
                    </span>
                  </div>
                </div>

                <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-black text-white shrink-0">
                  {cat.product_count ?? 0} Products
                </span>
              </div>

              <div className="py-4 space-y-2">
                <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold block">
                  Description
                </span>
                <p className="text-xs text-zinc-600 leading-relaxed font-light">
                  {cat.description || 'No description provided.'}
                </p>

                <div className="pt-2">
                  <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold block">
                    Customer Photo Source
                  </span>
                  <p className="text-[11px] font-mono text-zinc-500 truncate mt-0.5" title={cat.image_url}>
                    {cat.image_url}
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-2">
              <Link
                href={`/collections/${cat.slug}`}
                target="_blank"
                className="text-xs uppercase tracking-wider font-semibold text-zinc-600 hover:text-black flex items-center gap-1"
              >
                <span>Live View</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <button
                onClick={() => openEditModal(cat)}
                className="px-4 py-2 bg-black text-white hover:bg-zinc-800 text-xs uppercase tracking-widest font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Details</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Category Modal */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-xl w-full border border-zinc-300 shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <div>
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                  ID: {editingCategory.id}
                </span>
                <h2 className="font-sans text-xl font-bold uppercase tracking-tight text-black mt-0.5">
                  Edit Category: {editingCategory.name}
                </h2>
              </div>
              <button
                onClick={() => setEditingCategory(null)}
                className="p-1.5 text-zinc-400 hover:text-black transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 text-black focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black mb-1">
                  URL Slug *
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 text-black focus:outline-none focus:border-black font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 text-black focus:outline-none focus:border-black"
                />
              </div>

              {/* Image Preview & URL */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-black mb-1">
                  Category Photo *
                </label>

                <div className="flex items-center gap-4 p-3 bg-zinc-50 border border-zinc-200">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden bg-zinc-200 border border-zinc-300 shrink-0">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt="Preview"
                        fill
                        className="object-cover object-center"
                        sizes="64px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-400 text-[10px]">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-semibold block">
                      Image URL or Upload Below
                    </span>
                    <input
                      type="text"
                      required
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="/products/tee_white.jpg or https://..."
                      className="w-full px-3 py-1.5 text-xs bg-white border border-zinc-300 text-black focus:outline-none focus:border-black font-mono"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold block mb-1.5">
                    Upload New Image to Cloudflare R2
                  </span>
                  <R2ImageUploader
                    value={imageUrl}
                    onChange={(url) => setImageUrl(url)}
                    label="Upload to Cloudflare R2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  min={1}
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  className="w-24 px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 text-black focus:outline-none focus:border-black"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2 border border-zinc-300 text-xs uppercase tracking-wider font-semibold text-zinc-700 hover:text-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-black text-white hover:bg-zinc-800 text-xs uppercase tracking-widest font-semibold flex items-center gap-1.5 disabled:opacity-50"
                >
                  {submitting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
