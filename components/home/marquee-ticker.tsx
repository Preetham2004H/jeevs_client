'use client';

import React from 'react';
import { MarqueeItem } from '@/lib/types';

interface MarqueeTickerProps {
  items?: MarqueeItem[];
}

export function MarqueeTicker({ items = [] }: MarqueeTickerProps) {
  const defaultItems = [
    'DIWALI SALE DISCOUNT OFF 50%',
    'SIGN UP FOR 10% OFF YOUR FIRST ORDER',
    'SUBSCRIBE AND GET 10% OFF YOUR FIRST PURCHASE',
    'FREE SHIPPING ON ALL INDIA ORDERS ABOVE ₹499',
  ];

  const displayList = items.length > 0 && items.some(i => i.is_active)
    ? items.filter(i => i.is_active).map(i => i.text)
    : defaultItems;

  // Duplicate for seamless infinite loop
  const sequence = [...displayList, ...displayList, ...displayList];

  return (
    <div
      className="w-full bg-white text-[#111111] py-4 overflow-hidden border-t border-b border-[#ebebeb] select-none relative z-10"
      aria-label="Promotional marquee ribbon"
    >
      <div className="flex w-max animate-marquee-smooth hover:[animation-play-state:paused]">
        {/* Track A */}
        <div className="flex items-center space-x-10 shrink-0 px-5">
          {sequence.map((text, idx) => (
            <div key={`trackA-${idx}`} className="flex items-center space-x-8">
              <span className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.18em] font-sans text-[#111111] whitespace-nowrap">
                {text}
              </span>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" className="text-[#111111] shrink-0">
                <path d="M0 6c3 0 6-3 6-6 0 3 3 6 6 6-3 0-6 3-6 6 0-3-3-6-6-6Z" />
              </svg>
            </div>
          ))}
        </div>

        {/* Track B */}
        <div className="flex items-center space-x-10 shrink-0 px-5" aria-hidden="true">
          {sequence.map((text, idx) => (
            <div key={`trackB-${idx}`} className="flex items-center space-x-8">
              <span className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.18em] font-sans text-[#111111] whitespace-nowrap">
                {text}
              </span>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" className="text-[#111111] shrink-0">
                <path d="M0 6c3 0 6-3 6-6 0 3 3 6 6 6-3 0-6 3-6 6 0-3-3-6-6-6Z" />
              </svg>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
