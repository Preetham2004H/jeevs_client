'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Check, Plus, ShoppingBag, Eye, X } from 'lucide-react';
import { Product } from '@/lib/types';
import { useCart } from '@/context/cart-context';
import { useWishlist } from '@/context/wishlist-context';
import { useToast } from '@/context/toast-context';
import { QuickViewModal } from './quick-view-modal';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { success, error } = useToast();

  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [userChosenColor, setUserChosenColor] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>(
    product.available_sizes?.[0] || 'M'
  );
  const [isHovered, setIsHovered] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [mobileQuickAddOpen, setMobileQuickAddOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const colors = product.available_colors || [];
  const currentColor = colors[selectedColorIndex] || {
    name: product.variants?.[0]?.color_name || 'Standard',
    hex: product.variants?.[0]?.color_hex || '#000000',
    image_url: product.variants?.[0]?.image_url || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=900&auto=format&fit=crop',
  };

  // Secondary image for hover flip only if user hasn't explicitly clicked a color
  const matchingVariant = product.variants?.find((v) => v.color_name === currentColor.name);
  const secondaryImage = matchingVariant?.secondary_image_url;

  const displayImage = (!userChosenColor && isHovered && secondaryImage)
    ? secondaryImage
    : currentColor.image_url;

  const handleQuickAdd = (e: React.MouseEvent, size: string) => {
    e.preventDefault();
    e.stopPropagation();

    const matchingVariant =
      product.variants?.find(
        (v) => v.color_name === currentColor.name && v.size === size
      ) ||
      product.variants?.find((v) => v.size === size) ||
      product.variants?.[0];

    if (!matchingVariant || matchingVariant.stock <= 0) {
      error('Out of Stock', `${product.title} in size ${size} is currently out of stock.`);
      return;
    }

    addToCart({
      id: `${product.id}-${matchingVariant.id}-${size}`,
      productId: product.id,
      variantId: matchingVariant.id,
      title: product.title,
      slug: product.slug,
      price: product.price,
      compareAtPrice: product.compare_at_price,
      colorName: currentColor.name,
      colorHex: currentColor.hex,
      size: size,
      imageUrl: currentColor.image_url,
      maxStock: matchingVariant.stock,
    });

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
    success('Added to Bag', `${product.title} (${size}) placed in your bag.`);
  };

  const isFavorited = isInWishlist(product.id);

  // Calculate discount percentage
  const discountPercent =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
      : null;

  return (
    <div
      className="group relative flex flex-col bg-white transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 1. Product Image Container (Shopify Glozin 3:4 aspect-ratio with 10px rounded corners) */}
      <div className="relative aspect-[3/4] w-full bg-[#f5f5f5] rounded-[10px] overflow-hidden">
        <Link href={`/product/${product.slug}`} className="block w-full h-full relative">
          <Image
            src={displayImage || '/products/tee_black.jpg'}
            alt={product.title}
            fill
            onError={(e) => {
              const el = e.target as HTMLImageElement;
              if (el) el.src = '/products/tee_black.jpg';
            }}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Shopify Glozin Badge: Top-Left Red Percentage Off Pill */}
        <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1 z-10 pointer-events-none">
          {discountPercent ? (
            <span className="bg-[#D0473E] text-white text-[11px] font-semibold px-2 py-0.5 rounded-[4px] shadow-xs">
              -{discountPercent}%
            </span>
          ) : product.is_bestseller ? (
            <span className="bg-[#111111] text-white text-[10px] uppercase font-semibold px-2 py-0.5 rounded-[4px] shadow-xs">
              Bestseller
            </span>
          ) : product.is_new ? (
            <span className="bg-white text-[#111111] border border-[#ebebeb] text-[10px] uppercase font-semibold px-2 py-0.5 rounded-[4px] shadow-xs">
              New
            </span>
          ) : null}
        </div>

        {/* Action Buttons: Wishlist & Quick View (Round white icons top-right) */}
        <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5 transition-all duration-300">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product);
            }}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-md ${
              isFavorited
                ? 'bg-white text-[#D0473E]'
                : 'bg-white text-[#111111] hover:bg-[#111111] hover:text-white'
            }`}
            title={isFavorited ? 'Remove from Wishlist' : 'Add to Wishlist'}
            aria-label="Wishlist"
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-[#D0473E] text-[#D0473E]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsQuickViewOpen(true);
            }}
            className="w-9 h-9 rounded-full bg-white text-[#111111] hover:bg-[#111111] hover:text-white shadow-md transition-all opacity-0 group-hover:opacity-100 hidden sm:flex items-center justify-center"
            title="Quick View"
            aria-label="Quick View"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile Quick Add Floating Trigger Button */}
        <div className="absolute bottom-2.5 right-2.5 z-10 sm:hidden">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setMobileQuickAddOpen(!mobileQuickAddOpen);
            }}
            className="w-9 h-9 rounded-full bg-white text-[#111111] shadow-md flex items-center justify-center hover:bg-[#111111] hover:text-white active:scale-95 transition-all border border-[#ebebeb]"
            aria-label="Quick Select Size"
          >
            {mobileQuickAddOpen ? <X className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
          </button>
        </div>

        {/* Mobile Size Selection Overlay Drawer */}
        {mobileQuickAddOpen && (
          <div
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs z-30 flex flex-col justify-end p-2.5 animate-in fade-in duration-200"
          >
            <div className="bg-white p-3 rounded-[10px] shadow-2xl space-y-2 border border-[#ebebeb]">
              <div className="flex items-center justify-between pb-1 border-b border-[#ebebeb]">
                <span className="text-[11px] uppercase font-semibold text-[#111111]">
                  Select Size
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setMobileQuickAddOpen(false);
                  }}
                  className="text-zinc-400 hover:text-black p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1 pt-1">
                {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => {
                  const matchingVar = product.variants?.find(
                    (v) => v.color_name === currentColor.name && v.size === sz
                  ) || product.variants?.find((v) => v.size === sz);
                  const isAvailable = Boolean(matchingVar && matchingVar.stock > 0);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={(e) => {
                        if (!isAvailable) {
                          e.preventDefault();
                          e.stopPropagation();
                          error('Out of Stock', `${product.title} in size ${sz} is currently out of stock.`);
                          return;
                        }
                        setSelectedSize(sz);
                        handleQuickAdd(e, sz);
                        setMobileQuickAddOpen(false);
                      }}
                      className={`h-8 text-[11px] font-sans font-medium transition-all flex flex-col items-center justify-center rounded-[6px] ${
                        !isAvailable
                          ? 'bg-zinc-100 text-zinc-400 line-through'
                          : sz === selectedSize && justAdded
                          ? 'bg-emerald-600 text-white'
                          : 'border border-[#ebebeb] hover:border-[#111111] hover:bg-[#111111] hover:text-white text-[#111111] bg-white'
                      }`}
                      title={isAvailable ? `Add Size ${sz}` : `Size ${sz} - Out of Stock`}
                    >
                      <span>{sz}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Desktop Quick Size Selector on Hover (Shopify slide-up style) */}
        <div
          className={`absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md px-3 py-2.5 border-t border-[#ebebeb] transition-all duration-300 hidden sm:flex items-center justify-between z-20 ${
            isHovered
              ? 'translate-y-0 opacity-100 pointer-events-auto'
              : 'translate-y-full opacity-0 pointer-events-none'
          }`}
        >
          <span className="text-[11px] uppercase font-semibold text-[#111111]">
            Quick Add:
          </span>
          <div className="flex items-center gap-1.5">
            {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => {
              const matchingVar = product.variants?.find(
                (v) => v.color_name === currentColor.name && v.size === sz
              ) || product.variants?.find((v) => v.size === sz);
              const isAvailable = Boolean(matchingVar && matchingVar.stock > 0);
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={(e) => {
                    if (!isAvailable) {
                      e.preventDefault();
                      e.stopPropagation();
                      error('Out of Stock', `${product.title} in size ${sz} is currently out of stock.`);
                      return;
                    }
                    setSelectedSize(sz);
                    handleQuickAdd(e, sz);
                  }}
                  className={`w-7 h-7 text-[11px] font-sans font-medium transition-all flex items-center justify-center rounded-full ${
                    !isAvailable
                      ? 'text-zinc-400 line-through bg-zinc-50'
                      : sz === selectedSize && justAdded
                      ? 'bg-emerald-600 text-white'
                      : 'border border-[#ebebeb] hover:border-[#111111] hover:bg-[#111111] hover:text-white text-[#111111] bg-white'
                  }`}
                  title={isAvailable ? `Add Size ${sz}` : `Size ${sz} - Out of Stock`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Product Details Area (Shopify Glozin Centered Layout) */}
      <div className="pt-3 pb-2 flex flex-col items-center text-center bg-white">
        {/* Color Dots */}
        {colors.length > 1 && (
          <div className="flex items-center gap-1.5 mb-2">
            {colors.map((c, idx) => (
              <button
                key={c.name}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedColorIndex(idx);
                  setUserChosenColor(true);
                }}
                className={`w-3.5 h-3.5 rounded-full transition-all border border-black/10 ${
                  idx === selectedColorIndex
                    ? 'ring-2 ring-offset-2 ring-[#111111] scale-110'
                    : 'opacity-70 hover:opacity-100 hover:scale-105'
                }`}
                style={{ backgroundColor: c.hex }}
                title={c.name}
                aria-label={c.name}
              />
            ))}
          </div>
        )}

        {/* Product Title: Centered, Uppercase, 14-15px */}
        <Link href={`/product/${product.slug}`} className="block group/title max-w-full">
          <h3 className="font-sans text-[14px] sm:text-[15px] font-semibold text-[#111111] group-hover/title:text-[#D0473E] uppercase tracking-tight line-clamp-1 transition-colors">
            {product.title}
          </h3>
        </Link>

        {/* Pricing: Sale price in red (#D0473E), Compare price in dark-grey strikethrough */}
        <div className="mt-1.5 flex items-baseline justify-center gap-2">
          <span className="text-[14px] sm:text-[15px] font-semibold text-[#D0473E]">
            Rs. {product.price.toLocaleString('en-IN')}.00
          </span>
          {product.compare_at_price && (
            <span className="text-[12px] sm:text-[13px] text-[#888888] line-through">
              Rs. {product.compare_at_price.toLocaleString('en-IN')}.00
            </span>
          )}
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={product}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />
    </div>
  );
}
