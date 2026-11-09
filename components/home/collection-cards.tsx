'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Category } from '@/lib/types';

interface CollectionCardsProps {
  categories?: Category[];
}

export function CollectionCards({ categories = [] }: CollectionCardsProps) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="py-10 sm:py-14 bg-white border-b border-[#ebebeb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="text-center mb-8">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111111]">
            Top Collections
          </h2>
        </div>

        {/* Circular category row — horizontal swiper scroll on mobile, flex wrap on desktop */}
        <div
          className="flex gap-4 sm:gap-6 lg:gap-8 overflow-x-auto sm:flex-wrap sm:justify-center pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              className="group flex flex-col items-center flex-shrink-0 gap-2 text-center min-w-[85px] sm:min-w-0"
            >
              {/* Circular image */}
              <div className="relative w-[85px] h-[85px] sm:w-[130px] sm:h-[130px] lg:w-[160px] lg:h-[160px] rounded-full overflow-hidden bg-[#f5f5f5] border-2 border-[#ebebeb] group-hover:border-[#d0473e] transition-all duration-300 group-hover:scale-105 shadow-xs">
                <Image
                  src={cat.image_url || '/products/tee_graphic_black.jpg'}
                  alt={cat.name}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 640px) 85px, (max-width: 1024px) 130px, 160px"
                />
              </div>

              {/* Label */}
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em] text-[#111111] group-hover:text-[#d0473e] transition-colors leading-tight text-center max-w-[85px] sm:max-w-[140px] truncate">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
