import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HeroSlider } from '@/components/home/hero-slider';
import { DealOfTheWeekBanner } from '@/components/home/deal-of-the-week';
import { CollectionCards } from '@/components/home/collection-cards';
import { MarqueeTicker } from '@/components/home/marquee-ticker';
import { ProductCard } from '@/components/shop/product-card';
import {
  getAllProducts,
  getCategories,
  getActiveHeroSlides,
  getActiveMarqueeItems,
  getDealOfTheWeek,
} from '@/lib/db';

export const revalidate = 60; // Ultra-fast edge ISR cache

export default async function HomePage() {
  const [
    products,
    categories,
    heroSlides,
    marqueeItems,
    dealOfTheWeek,
  ] = await Promise.all([
    getAllProducts(),
    getCategories(),
    getActiveHeroSlides(),
    getActiveMarqueeItems(),
    getDealOfTheWeek(),
  ]);

  const bestSelling = products.slice(0, 4);
  const trendingProducts = products.length > 4 ? products.slice(4, 12) : products;

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Hero Slideshow (Shopify Glozin style) */}
      <HeroSlider slides={heroSlides} />

      {/* 2. Top Collections Circular Swiper */}
      <CollectionCards categories={categories} />

      {/* 3. Best Selling Section */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-[#ebebeb]">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111111] uppercase font-sans">
                Best Selling
              </h2>
              <p className="text-[13px] text-[#666666] mt-0.5">
                Top sale in this week
              </p>
            </div>

            <Link
              href="/collections/all"
              className="mt-3 sm:mt-0 text-[13px] font-semibold uppercase tracking-wider text-[#111111] hover:text-[#d0473e] flex items-center gap-1.5 transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {bestSelling.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Deal of the Week Banner (Hot Sale Offer 50% Off) - Dynamic from Admin */}
      <DealOfTheWeekBanner config={dealOfTheWeek} />

      {/* 5. Clean White Marquee Ribbon directly below Deal of the Week */}
      <MarqueeTicker items={marqueeItems} />

      {/* 6. Trending Cloth Section */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-[#ebebeb]">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111111] uppercase font-sans">
                Trending Cloth
              </h2>
              <p className="text-[13px] text-[#666666] mt-0.5">
                Explore popular styles &amp; fresh arrivals
              </p>
            </div>

            <Link
              href="/collections/all"
              className="mt-3 sm:mt-0 text-[13px] font-semibold uppercase tracking-wider text-[#111111] hover:text-[#d0473e] flex items-center gap-1.5 transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {trendingProducts.map((product) => (
              <ProductCard key={`trending-${product.id}`} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
