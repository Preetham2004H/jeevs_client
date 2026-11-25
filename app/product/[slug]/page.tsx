'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useUser } from '@clerk/nextjs';
import {
  Star,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Award,
  ChevronDown,
  Check,
  AlertCircle,
  Share2,
  Heart,
  MessageCircle,
  MessageSquare,
  Users,
  Flame,
  Tag,
  Sparkles,
  Zap,
  Copy,
  ChevronRight,
} from 'lucide-react';
import { Product, ProductVariant } from '@/lib/types';
import { useCart } from '@/context/cart-context';
import { useWishlist } from '@/context/wishlist-context';
import { useToast } from '@/context/toast-context';
import { ProductCard } from '@/components/shop/product-card';
import { SizeGuideModal, GARMENT_MEASUREMENTS } from '@/components/shop/size-guide-modal';

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { isSignedIn: isClerkSignedIn } = useUser();
  const isAuthenticated = isClerkSignedIn || status === 'authenticated';
  const { addToCart } = useCart();
  const { success, error, info } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [showWhySizeFit, setShowWhySizeFit] = useState(false);

  // Selection states
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pincodeChecked, setPincodeChecked] = useState(false);
  const [showMobileStickyBar, setShowMobileStickyBar] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowMobileStickyBar(window.scrollY > 480);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Live viewers simulation & urgent counter
  const [activeViewers, setActiveViewers] = useState(14);
  useEffect(() => {
    // Generate organic luxury viewing numbers between 11 and 28
    const interval = setInterval(() => {
      setActiveViewers((prev) => {
        const delta = Math.floor(Math.random() * 5) - 2; // -2 to +2
        const next = prev + delta;
        return next < 8 ? 12 : next > 34 ? 22 : next;
      });
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // Accordion states
  const [openAccordion, setOpenAccordion] = useState<string>('fabric');

  const { wishlist, toggleWishlist, isInWishlist } = useWishlist();

  const isFavorited = product ? isInWishlist(product.id) : false;

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${params.slug}`);
        const data = await res.json();
        if (data.success && data.product) {
          setProduct(data.product);
          setRelatedProducts(data.relatedProducts || []);
          if (data.product.available_sizes?.length) {
            const firstColor = data.product.available_colors?.[0]?.name;
            const inStockSize = data.product.available_sizes.find((sz: string) => {
              const v = data.product.variants?.find(
                (variant: any) =>
                  variant.color_name?.toLowerCase().trim() === firstColor?.toLowerCase().trim() &&
                  variant.size?.toUpperCase() === sz?.toUpperCase()
              );
              return v && v.stock > 0;
            });
            setSelectedSize(inStockSize || data.product.available_sizes[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load product', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center font-serif text-lg text-zinc-700">
        Presenting Garment Details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-4">
        <h2 className="font-serif text-2xl text-zinc-900">Garment Not Found</h2>
        <p className="text-xs text-zinc-500 mt-1">This piece may have been retired to the archive.</p>
        <Link
          href="/shop"
          className="mt-6 px-6 py-2.5 bg-[#0C1427] text-white text-xs uppercase tracking-widest"
        >
          Back to Collection
        </Link>
      </div>
    );
  }

  const colors = product.available_colors || [];
  const currentColor = colors[selectedColorIndex] || {
    name: product.variants?.[0]?.color_name || 'Standard',
    hex: product.variants?.[0]?.color_hex || '#0C172D',
    image_url: product.variants?.[0]?.image_url || '',
  };

  // Find all images for this colourway
  const matchingVariants = product.variants?.filter((v) => v.color_name === currentColor.name) || [];
  const galleryImages: string[] = [];
  matchingVariants.forEach((v) => {
    if (v.image_url && !galleryImages.includes(v.image_url)) {
      galleryImages.push(v.image_url);
    }
    if (v.secondary_image_url && !galleryImages.includes(v.secondary_image_url)) {
      galleryImages.push(v.secondary_image_url);
    }
  });
  if (galleryImages.length === 0 && currentColor.image_url) {
    galleryImages.push(currentColor.image_url);
  }

  // Active Variant strictly based on selected color + size (no fallback to other colors)
  const activeVariant =
    product.variants?.find(
      (v) =>
        v.color_name?.toLowerCase().trim() === currentColor.name?.toLowerCase().trim() &&
        v.size?.toUpperCase() === selectedSize?.toUpperCase()
    ) || null;

  const currentStock = activeVariant ? (activeVariant.stock ?? 0) : 0;
  const isOutOfStock = !activeVariant || currentStock <= 0;

  const selectedMeasurement =
    GARMENT_MEASUREMENTS.find((m) => m.size.toUpperCase() === selectedSize?.toUpperCase()) ||
    GARMENT_MEASUREMENTS[1];

  const unavailableSizes = ['S', 'M', 'L', 'XL', 'XXL'].filter((sz) => {
    const v = product.variants?.find(
      (variant) =>
        variant.color_name?.toLowerCase().trim() === currentColor.name?.toLowerCase().trim() &&
        variant.size?.toUpperCase() === sz
    );
    return !v || (v.stock ?? 0) <= 0;
  });

  const handleAddToCart = () => {
    if (!activeVariant || isOutOfStock) {
      error('Out of Stock', `Size ${selectedSize} is currently out of stock.`);
      return;
    }

    addToCart(
      {
        id: `${product.id}-${activeVariant.id}-${selectedSize}`,
        productId: product.id,
        variantId: activeVariant.id,
        title: product.title,
        slug: product.slug,
        price: product.price,
        compareAtPrice: product.compare_at_price,
        colorName: currentColor.name,
        colorHex: currentColor.hex,
        size: selectedSize,
        imageUrl: galleryImages[0] || currentColor.image_url,
        maxStock: currentStock,
      },
      quantity
    );

    success('Placed in Bag', `${product.title} (${selectedSize}) is ready.`);
  };

  const handleBuyNow = () => {
    if (!activeVariant || isOutOfStock) {
      error('Out of Stock', `Size ${selectedSize} is currently out of stock.`);
      return;
    }
    handleAddToCart();
    if (!isAuthenticated) {
      router.push('/login?callbackUrl=/checkout');
    } else {
      router.push('/checkout');
    }
  };

  const discountPercent = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : null;

  return (
    <div className="bg-[#FFFFFF] min-h-screen">
      {/* Breadcrumb Navigation */}
      <div className="border-b border-zinc-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-3 text-[10px] text-zinc-400 uppercase tracking-[0.25em] flex items-center gap-2">
          <Link href="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            href={product.category_slug ? `/collections/${product.category_slug}` : '/collections/all'}
            className="hover:text-black transition-colors"
          >
            {product.category_name || 'T-Shirts'}
          </Link>
          <span>/</span>
          <span className="text-[#0E0E0E] font-medium truncate max-w-xs">{product.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-3 pb-10 sm:py-8 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: High-Res Vertical Photo Stream & Gallery (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Main Stage Image */}
            <div className="relative aspect-[3/4] w-full bg-[#F6F5F3] overflow-hidden group">
              <Image
                src={galleryImages[activeImageIndex] || galleryImages[0] || '/products/tee_black.jpg'}
                alt={product.title}
                fill
                priority
                onError={(e) => {
                  const el = e.target as HTMLImageElement;
                  if (el) el.src = '/products/tee_black.jpg';
                }}
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-103"
              />

              {/* Minimal Tag */}
              {discountPercent && (
                <div className="absolute top-4 left-4 bg-[#0E0E0E] text-white text-[9px] font-medium px-3 py-1 uppercase tracking-[0.25em]">
                  Privilege {discountPercent}%
                </div>
              )}
            </div>

            {/* Thumbnail Navigation */}
            {galleryImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 pt-1">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 h-24 bg-[#F6F5F3] transition-all shrink-0 ${
                      idx === activeImageIndex
                        ? 'ring-1 ring-[#0E0E0E]'
                        : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={img}
                      alt=""
                      fill
                      onError={(e) => {
                        const el = e.target as HTMLImageElement;
                        if (el) el.src = '/products/tee_black.jpg';
                      }}
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Sticky Garment Information & Purchasing (5 cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div>
              {/* Category & Reference SKU */}
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.28em] text-zinc-400 font-medium mb-1.5">
                <span>{product.category_name || product.fit}</span>
                <span>REF. SHP-0{product.id}</span>
              </div>

              {/* Title */}
              <h1 className="font-sans text-2xl sm:text-3xl lg:text-4xl text-[#111111] font-semibold tracking-tight leading-snug">
                {product.title}
              </h1>

              {/* Pricing */}
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-xl sm:text-2xl font-sans font-bold text-[#d0473e]">
                  Rs. {product.price.toLocaleString('en-IN')}.00
                </span>
                {product.compare_at_price && (
                  <span className="text-sm text-zinc-400 line-through">
                    Rs. {product.compare_at_price.toLocaleString('en-IN')}.00
                  </span>
                )}
                <span className="text-[11px] text-zinc-500 ml-auto">Taxes &amp; shipping calculated at checkout</span>
              </div>
            </div>

            {/* Real-time Viewing Counter Banner */}
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#F6F5F3] text-xs text-zinc-800">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0E0E0E]"></span>
              </span>
              <div className="flex items-center gap-1.5 flex-1">
                <Users className="w-3.5 h-3.5 text-zinc-600" />
                <span className="text-[11px] text-zinc-700">
                  <strong className="font-medium text-[#0E0E0E]">{activeViewers} people</strong> are viewing this.
                </span>
              </div>
            </div>

            {/* Colourway Selection */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-sm font-bold text-zinc-900">
                  Colour{' '}
                  <span className="font-normal text-zinc-700 ml-0.5">{currentColor.name}</span>
                </span>
              </div>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {colors.map((c, idx) => {
                  const isColorSelected = idx === selectedColorIndex;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => {
                        setSelectedColorIndex(idx);
                        setActiveImageIndex(0);
                      }}
                      className={`relative shrink-0 transition-all overflow-hidden ${
                        c.image_url
                          ? `w-14 h-16 rounded-xl border-2 bg-[#F6F5F3] ${
                              isColorSelected
                                ? 'border-[#0E0E0E] ring-2 ring-[#0E0E0E]/15 shadow-sm'
                                : 'border-zinc-200 hover:border-zinc-400 opacity-85 hover:opacity-100'
                            }`
                          : `w-8 h-8 rounded-full border border-black/15 flex items-center justify-center ${
                              isColorSelected
                                ? 'ring-2 ring-offset-2 ring-[#0E0E0E] scale-110 shadow-sm'
                                : 'opacity-70 hover:opacity-100 hover:scale-105'
                            }`
                      }`}
                      style={!c.image_url ? { backgroundColor: c.hex } : undefined}
                      title={c.name}
                      aria-label={c.name}
                    >
                      {c.image_url ? (
                        <img
                          src={c.image_url}
                          alt={c.name}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        isColorSelected && (
                          <Check className={`w-3.5 h-3.5 ${['#ffffff', '#f8f8f8', '#fafafa', '#ece6dc', '#f4efea', '#d7c9b8', '#efe8dc', '#f7f3e9'].includes(c.hex.toLowerCase()) ? 'text-black' : 'text-white'}`} />
                        )
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-sm font-bold text-zinc-900 block">
                    Size: <span className="text-[#0E0E0E]">{selectedSize}</span>
                  </span>
                  <span className="text-xs text-zinc-500 mt-0.5 block">
                    GARMENT: Chest {selectedMeasurement.chestIn}in
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="text-[#E11D48] hover:text-[#BE123C] text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-0.5 shrink-0"
                >
                  <span>Size Chart</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => {
                  const variantForSize = product.variants?.find(
                    (v) =>
                      v.color_name?.toLowerCase().trim() === currentColor.name?.toLowerCase().trim() &&
                      v.size?.toUpperCase() === sz?.toUpperCase()
                  );
                  const isAvailable = Boolean(variantForSize && (variantForSize.stock ?? 0) > 0);
                  const isSelected = selectedSize?.toUpperCase() === sz?.toUpperCase();

                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        setSelectedSize(sz);
                        if (!isAvailable) {
                          error('Out of Stock', `Size ${sz} is currently out of stock. Please select another size or request restock.`);
                        }
                      }}
                      className={`relative py-1.5 sm:py-2 px-0.5 sm:px-1 min-h-[46px] text-xs font-sans font-medium transition-all rounded-full border flex flex-col items-center justify-center ${
                        isSelected && isAvailable
                          ? 'bg-[#0E0E0E] text-white border-[#0E0E0E] shadow-sm'
                          : isSelected && !isAvailable
                          ? 'bg-rose-50 text-rose-900 border-rose-400 ring-2 ring-rose-200'
                          : !isAvailable
                          ? 'bg-zinc-50 text-zinc-400 border-zinc-200 hover:border-zinc-300'
                          : 'bg-white text-zinc-800 border-zinc-300 hover:border-black active:bg-zinc-100'
                      }`}
                      title={isAvailable ? `Select Size ${sz}` : `Size ${sz} - Out of Stock`}
                    >
                      <span className={!isAvailable ? 'line-through text-zinc-400' : ''}>{sz}</span>
                      {!isAvailable && (
                        <span className="text-[6.5px] sm:text-[7px] font-bold uppercase tracking-tight text-rose-600 leading-none mt-0.5 text-center px-0.5 whitespace-nowrap">
                          Out of Stock
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* We Suggest Size Card */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white">
                  <span className="text-xs sm:text-sm font-semibold text-[#1E1B4B]">
                    We Suggest Size {selectedSize}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowWhySizeFit((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#312E81] text-xs font-semibold transition-colors shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#4338CA] fill-[#4338CA]" />
                    <span>Why {selectedSize} for me?</span>
                  </button>
                </div>
                {showWhySizeFit && (
                  <div className="p-3 rounded-xl bg-[#F5F7FF] border border-indigo-100 text-[11px] text-zinc-700 leading-relaxed animate-in fade-in duration-150">
                    <strong className="text-[#1E1B4B]">Size {selectedSize} Fit Guide:</strong> Chest <strong>{selectedMeasurement.chestIn} in</strong>, Front Length <strong>{selectedMeasurement.lengthIn} in</strong>, Across Shoulder <strong>{selectedMeasurement.shoulderIn} in</strong>. Cut in {product.fit || 'Architectural Streetwear Fit'} —{' '}
                    <button
                      type="button"
                      onClick={() => setIsSizeGuideOpen(true)}
                      className="text-[#E11D48] font-semibold underline"
                    >
                      View full Size Chart
                    </button>
                    .
                  </div>
                )}
                <p className="text-[11px] text-zinc-500 px-0.5">
                  Tap Size Chart above for exact inches/cm &amp; garment measurement guide
                </p>
              </div>

              {/* Out of Stock Notice Banner */}
              {isOutOfStock && (
                <div className="p-3 bg-amber-50/90 border border-amber-300 text-amber-950 text-xs rounded-xs flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-1 duration-200">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                    <span className="text-[11px] leading-snug">
                      Size <strong>{selectedSize}</strong> is currently out of stock. Request priority restock with our atelier:
                    </span>
                  </div>
                  <a
                    href={`https://wa.me/918310274918?text=${encodeURIComponent(`Hello AVIVEKY, I would like to request / pre-order ${product.title} in size ${selectedSize}. Please notify me when available.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-[#0E0E0E] hover:bg-zinc-800 text-white text-[10px] uppercase tracking-wider font-semibold rounded-full shrink-0 shadow-xs"
                  >
                    Request
                  </a>
                </div>
              )}
            </div>

            {/* CTAs: Place in Cart & WhatsApp & Wishlist */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <div className="flex-1">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => {
                      if (isOutOfStock) {
                        error('Out of Stock', `Size ${selectedSize} is currently out of stock and cannot be added to bag.`);
                        return;
                      }
                      handleAddToCart();
                    }}
                    className={`w-full py-4 rounded-full text-[11px] uppercase tracking-[0.25em] font-medium transition-all text-center shadow-sm ${
                      isOutOfStock
                        ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed opacity-60'
                        : 'bg-white border border-[#0E0E0E] hover:bg-zinc-50 text-[#0E0E0E] cursor-pointer'
                    }`}
                  >
                    {isOutOfStock ? `Size ${selectedSize} Out of Stock` : 'Place in Cart'}
                  </button>
                </div>

                <div className="flex-1">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => {
                      if (isOutOfStock) {
                        error('Out of Stock', `Size ${selectedSize} is currently out of stock.`);
                        return;
                      }
                      handleBuyNow();
                    }}
                    className={`w-full py-4 rounded-full text-[11px] uppercase tracking-[0.25em] font-medium transition-all text-center shadow-md ${
                      isOutOfStock
                        ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed opacity-60'
                        : 'bg-[#0E0E0E] hover:bg-zinc-800 text-white cursor-pointer'
                    }`}
                  >
                    {isOutOfStock ? `Size ${selectedSize} Out of Stock` : 'Buy Now'}
                  </button>
                </div>

                {/* Wishlist Button */}
                <button
                  onClick={() => product && toggleWishlist(product)}
                  className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all self-center shrink-0 ${
                    isFavorited
                      ? 'bg-rose-50 border-rose-300 text-rose-600'
                      : 'border-zinc-300 hover:border-black text-zinc-700 bg-white'
                  }`}
                  title={isFavorited ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  aria-label="Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isFavorited ? 'fill-rose-600 text-rose-600' : ''}`} />
                </button>
              </div>

              <div className="pt-2 flex items-center justify-around text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                <span>Complimentary Delivery</span>
                <span>•</span>
                <span>Express Shipping</span>
                <span>•</span>
                <span>Authentic Supima®</span>
              </div>
            </div>

            {/* Pincode Availability Checker */}
            <div className="p-4 border border-zinc-200 bg-white space-y-2">
              <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-zinc-500 block">
                Estimated Delivery
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => {
                    setPincode(e.target.value);
                    setPincodeChecked(false);
                  }}
                  placeholder="Enter 6-digit Pincode"
                  className="flex-1 px-3 py-2 text-xs bg-[#F6F5F3] font-mono focus:outline-none"
                />
                <button
                  onClick={() => setPincodeChecked(true)}
                  disabled={pincode.length < 6}
                  className="px-5 py-2 rounded-full bg-[#0E0E0E] text-white text-[10px] uppercase tracking-widest font-medium disabled:opacity-40"
                >
                  Check
                </button>
              </div>
              {pincodeChecked && (
                <p className="text-xs text-emerald-700 font-medium mt-1">
                  ✓ Available for express delivery by {new Date(Date.now() + 3 * 86400000).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })} to {pincode}.
                </p>
              )}
            </div>

            {/* Collapsible Accordions */}
            <div className="border-t border-zinc-200 divide-y divide-zinc-200 pt-2 text-xs">
              {/* Fabric & Craftsmanship */}
              <div className="py-3">
                <button
                  onClick={() => setOpenAccordion(openAccordion === 'fabric' ? '' : 'fabric')}
                  className="w-full flex items-center justify-between text-left font-serif font-semibold text-zinc-900 text-sm"
                >
                  <span>Fabric & Craftsmanship Details</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      openAccordion === 'fabric' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'fabric' && (
                  <div className="pt-3 space-y-2 text-zinc-600 leading-relaxed font-light">
                    <p>{product.fabric_details}</p>
                    <p>{product.description}</p>
                    <p className="font-semibold text-zinc-800">Care: {product.care_instructions}</p>
                  </div>
                )}
              </div>

              {/* Sizing & Fit Guide */}
              <div className="py-3">
                <button
                  onClick={() => setOpenAccordion(openAccordion === 'sizing' ? '' : 'sizing')}
                  className="w-full flex items-center justify-between text-left font-serif font-semibold text-zinc-900 text-sm"
                >
                  <span>Sizing & Tailoring Specifications</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      openAccordion === 'sizing' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'sizing' && (
                  <div className="pt-3 space-y-3 text-zinc-600">
                    <p className="text-xs">
                      Our silhouettes follow English tailoring standards. If you prefer a relaxed drape, consider sizing up.
                    </p>
                    <table className="w-full text-[11px] text-left border border-zinc-200">
                      <thead className="bg-zinc-100">
                        <tr>
                          <th className="p-2">Size</th>
                          <th className="p-2">Chest (Inches)</th>
                          <th className="p-2">Length (Inches)</th>
                          <th className="p-2">Shoulder (Inches)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200">
                        <tr><td className="p-2 font-bold">S</td><td className="p-2">38&quot;</td><td className="p-2">27.5&quot;</td><td className="p-2">16.5&quot;</td></tr>
                        <tr><td className="p-2 font-bold">M</td><td className="p-2">40&quot;</td><td className="p-2">28.5&quot;</td><td className="p-2">17.5&quot;</td></tr>
                        <tr><td className="p-2 font-bold">L</td><td className="p-2">42&quot;</td><td className="p-2">29.5&quot;</td><td className="p-2">18.5&quot;</td></tr>
                        <tr><td className="p-2 font-bold">XL</td><td className="p-2">44&quot;</td><td className="p-2">30.5&quot;</td><td className="p-2">19.5&quot;</td></tr>
                        <tr><td className="p-2 font-bold">XXL</td><td className="p-2">46&quot;</td><td className="p-2">31.5&quot;</td><td className="p-2">20.5&quot;</td></tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Shipping & Delivery */}
              <div className="py-3">
                <button
                  onClick={() => setOpenAccordion(openAccordion === 'shipping' ? '' : 'shipping')}
                  className="w-full flex items-center justify-between text-left font-serif font-semibold text-zinc-900 text-sm"
                >
                  <span>Shipping & Express Delivery</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      openAccordion === 'shipping' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'shipping' && (
                  <div className="pt-3 space-y-2 text-zinc-600 leading-relaxed font-light">
                    <p>• 100% Free Express Delivery on all orders nationwide with doorstep tracking.</p>
                    <p>• Hand-inspected, branded bespoke box packaging with signature tissue wrap.</p>
                    <p>• Real-time dispatch alerts and live tracking via SMS and WhatsApp.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Carousel */}
        {relatedProducts.length > 0 && (
          <div className="mt-24 pt-14 border-t border-zinc-200 space-y-10">
            <div className="text-center space-y-1">
              <span className="text-[10px] uppercase tracking-[0.35em] text-zinc-400 font-medium">
                Recommendations
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#0E0E0E]">
                Complementary Silhouettes
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Size Guide Modal */}
      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        productType={product?.category_name || 'Heavyweight Garment'}
        selectedSize={selectedSize}
        onSelectSize={(sz) => {
          setSelectedSize(sz);
          if (unavailableSizes.includes(sz)) {
            error('Out of Stock', `Size ${sz} is currently out of stock. Please select another size.`);
          }
        }}
        onAddToCart={handleAddToCart}
        isOutOfStock={isOutOfStock}
        unavailableSizes={unavailableSizes}
      />

      {/* Floating Sticky Purchase Bar on Mobile Phones */}
      {showMobileStickyBar && product && (
        <div className="lg:hidden fixed bottom-[57px] left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-zinc-200 px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.1)] flex items-center justify-between gap-3 animate-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-10 h-12 bg-zinc-100 rounded-xs overflow-hidden shrink-0 border border-zinc-200">
              <Image
                src={galleryImages[0] || '/products/tee_black.jpg'}
                alt=""
                fill
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#0E0E0E] truncate">{product.title}</p>
              <p className="text-[11px] font-semibold text-zinc-900 flex items-center gap-1.5">
                <span>₹{product.price.toLocaleString('en-IN')}</span>
                <span className="text-[10px] text-zinc-400 font-normal">| Size {selectedSize}</span>
              </p>
            </div>
          </div>

          <div
            onClick={() => {
              if (isOutOfStock) {
                error('Out of Stock', `Size ${selectedSize} is currently out of stock.`);
              }
            }}
          >
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 transition-all shadow-sm ${
                isOutOfStock
                  ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed pointer-events-none'
                  : 'bg-[#0E0E0E] text-white hover:bg-black active:scale-95 cursor-pointer'
              }`}
            >
              {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
