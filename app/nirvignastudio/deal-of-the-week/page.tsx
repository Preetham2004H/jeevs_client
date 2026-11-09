'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Flame,
  Check,
  RefreshCw,
  ExternalLink,
  Save,
  RotateCcw,
  Eye,
  Smartphone,
  Monitor,
  Link as LinkIcon,
  Tag,
  Clock,
  Sparkles
} from 'lucide-react';
import { DealOfTheWeekConfig, Product } from '@/lib/types';
import { useToast } from '@/context/toast-context';
import { R2ImageUploader } from '@/components/admin/r2-image-uploader';

export default function AdminDealOfTheWeekPage() {
  const { success, error } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  // Form State
  const [eyebrow, setEyebrow] = useState('DEAL OF THE WEEK');
  const [title, setTitle] = useState('HOT SALE OFFER 50%OFF');
  const [subtitle, setSubtitle] = useState('Explore our considered collection for the new season.');
  const [statusText, setStatusText] = useState('Time expired');
  const [buttonText, setButtonText] = useState('Get at Only RS. 1,299.00');
  const [productLink, setProductLink] = useState('/collections/all');
  const [desktopImage, setDesktopImage] = useState('https://stitchclothes-shop.myshopify.com/cdn/shop/files/Untitled_design_-_2024-12-13T160001.490.png?v=1737620630&width=1920');
  const [mobileImage, setMobileImage] = useState('https://stitchclothes-shop.myshopify.com/cdn/shop/files/HOODIS_1.png?v=1737620630&width=720');
  const [isActive, setIsActive] = useState(true);

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [dealRes, prodRes] = await Promise.all([
        fetch('/api/admin/deal-of-the-week'),
        fetch('/api/admin/products'),
      ]);

      const dealData = await dealRes.json();
      if (dealData.success && dealData.deal) {
        const d: DealOfTheWeekConfig = dealData.deal;
        setEyebrow(d.eyebrow || 'DEAL OF THE WEEK');
        setTitle(d.title || 'HOT SALE OFFER 50%OFF');
        setSubtitle(d.subtitle || 'Explore our considered collection for the new season.');
        setStatusText(d.status_text || 'Time expired');
        setButtonText(d.button_text || 'Get at Only RS. 1,299.00');
        setProductLink(d.product_link || '/collections/all');
        setDesktopImage(d.desktop_image || 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/Untitled_design_-_2024-12-13T160001.490.png?v=1737620630&width=1920');
        setMobileImage(d.mobile_image || 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/HOODIS_1.png?v=1737620630&width=720');
        setIsActive(d.is_active ?? true);
      }

      const prodData = await prodRes.json();
      if (prodData.success) {
        setProducts(prodData.products || []);
      }
    } catch (err) {
      console.error(err);
      error('Load Error', 'Failed to fetch settings from database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Save handler
  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const payload: DealOfTheWeekConfig = {
        eyebrow: eyebrow.trim(),
        title: title.trim(),
        subtitle: subtitle.trim(),
        status_text: statusText.trim(),
        button_text: buttonText.trim(),
        product_link: productLink.trim(),
        desktop_image: desktopImage.trim(),
        mobile_image: mobileImage.trim(),
        is_active: isActive,
      };

      const res = await fetch('/api/admin/deal-of-the-week', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        success('Saved', 'Deal of the Week updated successfully!');
      } else {
        error('Save Failed', data.message || 'Error updating settings');
      }
    } catch {
      error('Error', 'Network error while saving settings');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setEyebrow('DEAL OF THE WEEK');
    setTitle('HOT SALE OFFER 50%OFF');
    setSubtitle('Explore our considered collection for the new season.');
    setStatusText('Time expired');
    setButtonText('Get at Only RS. 1,299.00');
    setProductLink('/collections/all');
    setDesktopImage('https://stitchclothes-shop.myshopify.com/cdn/shop/files/Untitled_design_-_2024-12-13T160001.490.png?v=1737620630&width=1920');
    setMobileImage('https://stitchclothes-shop.myshopify.com/cdn/shop/files/HOODIS_1.png?v=1737620630&width=720');
    setIsActive(true);
    success('Reset', 'Values reset to Glozin defaults. Click "Save Changes" to publish.');
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 font-bold flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-rose-600" />
            Homepage Campaign Section
          </span>
          <h1 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight text-black mt-1">
            Deal of the Week / Hot Sale Banner
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Configure the central promotional campaign banner and connect it directly to any product in your catalog.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="px-3.5 py-2 border border-zinc-300 hover:border-black text-xs uppercase tracking-wider font-semibold text-zinc-700 hover:text-black flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="px-6 py-2 bg-black hover:bg-zinc-800 text-white text-xs uppercase tracking-widest font-bold flex items-center gap-2 shadow-sm transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Form (Left) & Live Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Controls (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-zinc-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <h2 className="text-sm uppercase tracking-wider font-bold text-black flex items-center gap-2">
              <Tag className="w-4 h-4 text-zinc-700" />
              Banner Configuration
            </h2>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-zinc-600 cursor-pointer flex items-center gap-2">
                <span>Display on Home</span>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-black focus:ring-black accent-black cursor-pointer"
                />
              </label>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {/* 1. Eyebrow & Status Text */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-bold text-zinc-700 mb-1.5">
                  Eyebrow Tag
                </label>
                <input
                  type="text"
                  value={eyebrow}
                  onChange={(e) => setEyebrow(e.target.value)}
                  placeholder="e.g. DEAL OF THE WEEK"
                  className="w-full px-3 py-2 text-xs border border-zinc-300 focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-bold text-zinc-700 mb-1.5">
                  Timer / Status Label
                </label>
                <input
                  type="text"
                  value={statusText}
                  onChange={(e) => setStatusText(e.target.value)}
                  placeholder="e.g. Time expired, Ends in 2 Days..."
                  className="w-full px-3 py-2 text-xs border border-zinc-300 focus:outline-none focus:border-black"
                />
              </div>
            </div>

            {/* 2. Main Heading */}
            <div>
              <label className="block text-[11px] uppercase tracking-wider font-bold text-zinc-700 mb-1.5">
                Main Headline *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. HOT SALE OFFER 50%OFF"
                required
                className="w-full px-3 py-2 text-sm font-semibold border border-zinc-300 focus:outline-none focus:border-black"
              />
            </div>

            {/* 3. Subtitle Description */}
            <div>
              <label className="block text-[11px] uppercase tracking-wider font-bold text-zinc-700 mb-1.5">
                Subtitle Description
              </label>
              <textarea
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                rows={2}
                placeholder="Explore our considered collection for the new season."
                className="w-full px-3 py-2 text-xs border border-zinc-300 focus:outline-none focus:border-black"
              />
            </div>

            {/* 4. Button Text & Product Link (Key Feature Requested!) */}
            <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-sm space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black border-b border-zinc-200 pb-2">
                <LinkIcon className="w-4 h-4 text-zinc-600" />
                <span>Call-to-Action &amp; Product Link</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold text-zinc-700 mb-1.5">
                    Button Text *
                  </label>
                  <input
                    type="text"
                    value={buttonText}
                    onChange={(e) => setButtonText(e.target.value)}
                    placeholder="e.g. Get at Only RS. 1,299.00"
                    required
                    className="w-full px-3 py-2 text-xs border border-zinc-300 focus:outline-none focus:border-black bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold text-zinc-700 mb-1.5">
                    Select Target Product
                  </label>
                  <select
                    onChange={(e) => {
                      if (e.target.value) setProductLink(e.target.value);
                    }}
                    className="w-full px-3 py-2 text-xs border border-zinc-300 focus:outline-none focus:border-black bg-white"
                  >
                    <option value="">-- Choose from Catalog --</option>
                    {products.map((p) => (
                      <option key={p.id} value={`/product/${p.slug}`}>
                        {p.title} (₹{p.price})
                      </option>
                    ))}
                    <option value="/collections/oversized-t-shirts">Category: Oversized T-Shirts</option>
                    <option value="/collections/t-shirts">Category: T-Shirts</option>
                    <option value="/collections/plain-t-shirts">Category: Plain T-Shirts</option>
                    <option value="/collections/all">All Products</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-bold text-zinc-700 mb-1.5">
                  Target Product URL / Route
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={productLink}
                    onChange={(e) => setProductLink(e.target.value)}
                    placeholder="e.g. /product/black-panther-hoodie or /collections/all"
                    required
                    className="flex-1 px-3 py-2 text-xs border border-zinc-300 focus:outline-none focus:border-black bg-white font-mono"
                  />
                  {productLink && (
                    <a
                      href={productLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 border border-zinc-300 hover:border-black text-zinc-600 hover:text-black transition-colors"
                      title="Test Link in New Tab"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* 5. Desktop & Mobile Image URLs */}
            <div className="space-y-4 pt-2">
              <R2ImageUploader
                label="Desktop Image (1920x800 Wide Banner)"
                value={desktopImage}
                onChange={setDesktopImage}
                recommendedRatio="2.4:1 (1920x800)"
                placeholder="https://... or upload to Cloudflare R2"
              />

              <R2ImageUploader
                label="Mobile Image (Portrait 750x960 Crop)"
                value={mobileImage}
                onChange={setMobileImage}
                recommendedRatio="0.78:1 (750x960)"
                placeholder="https://... or upload to Cloudflare R2"
              />
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-zinc-200 flex items-center justify-between">
              <button
                type="button"
                onClick={handleResetDefaults}
                className="text-xs text-zinc-500 hover:text-black flex items-center gap-1 font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Glozin Defaults</span>
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-black hover:bg-zinc-800 text-white text-xs uppercase tracking-widest font-bold shadow-md transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Publishing...' : 'Save & Publish'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Live Preview Column (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-zinc-200 p-4 shadow-sm flex items-center justify-between">
            <span className="text-xs uppercase font-bold tracking-wider text-black flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-zinc-600" />
              Live Preview
            </span>
            <div className="flex items-center gap-1 bg-zinc-100 p-0.5 rounded">
              <button
                type="button"
                onClick={() => setPreviewMode('desktop')}
                className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center gap-1 transition-all ${
                  previewMode === 'desktop'
                    ? 'bg-white shadow-xs text-black'
                    : 'text-zinc-500 hover:text-black'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" /> Desktop
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('mobile')}
                className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center gap-1 transition-all ${
                  previewMode === 'mobile'
                    ? 'bg-white shadow-xs text-black'
                    : 'text-zinc-500 hover:text-black'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" /> Mobile
              </button>
            </div>
          </div>

          {/* Render Preview Box */}
          <div className="border border-zinc-200 bg-[#EAE8E6] overflow-hidden shadow-md">
            {previewMode === 'desktop' ? (
              /* Desktop Preview */
              <div className="relative w-full h-[360px] overflow-hidden">
                {desktopImage ? (
                  <Image
                    src={desktopImage}
                    alt={title}
                    fill
                    className="object-cover object-right"
                  />
                ) : (
                  <div className="w-full h-full bg-zinc-200 flex items-center justify-center text-zinc-400 text-xs">
                    No desktop image
                  </div>
                )}
                <div className="absolute inset-0 z-10 flex items-center p-6 bg-gradient-to-r from-black/40 via-transparent to-transparent sm:from-transparent">
                  <div className="max-w-xs space-y-2 text-left">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#111111] block">
                      {eyebrow}
                    </span>
                    <h3 className="text-xl font-bold uppercase text-[#111111] leading-tight font-sans">
                      {title}
                    </h3>
                    <p className="text-[11px] text-[#444444] line-clamp-2">
                      {subtitle}
                    </p>
                    <span className="text-[10px] text-zinc-500 block">
                      {statusText}
                    </span>
                    <div className="pt-1">
                      <span className="inline-block px-4 py-2 bg-[#111111] text-white text-[10px] uppercase font-bold tracking-wider rounded-full shadow">
                        {buttonText}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Mobile Preview */
              <div className="flex flex-col w-full max-w-xs mx-auto bg-[#EAE8E6] p-4 text-center space-y-3">
                <div className="relative w-full h-[240px] rounded overflow-hidden">
                  {mobileImage ? (
                    <Image
                      src={mobileImage}
                      alt={title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-zinc-200 flex items-center justify-center text-zinc-400 text-xs">
                      No mobile image
                    </div>
                  )}
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block">
                    {eyebrow}
                  </span>
                  <h3 className="text-base font-bold uppercase text-[#111111] leading-tight">
                    {title}
                  </h3>
                  <p className="text-[11px] text-[#444444] line-clamp-2">
                    {subtitle}
                  </p>
                  <span className="text-[10px] text-zinc-500 block">
                    {statusText}
                  </span>
                  <div className="pt-1">
                    <span className="inline-block w-full py-2 bg-[#111111] text-white text-[10px] uppercase font-bold tracking-wider rounded-full shadow">
                      {buttonText}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-3 bg-zinc-100 text-zinc-600 text-[11px] border border-zinc-200 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <span>
              Changes saved here reflect in real-time across both mobile and desktop views on your store homepage.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
