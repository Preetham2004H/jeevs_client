'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HeroSlide } from '@/lib/types';

interface ExtendedHeroSlide extends HeroSlide {
  mobile_image_url?: string;
}

interface HeroSliderProps {
  slides?: HeroSlide[];
}

export function HeroSlider({ slides = [] }: HeroSliderProps) {
  const defaultSlides: ExtendedHeroSlide[] = [
    {
      id: 'slide-1',
      title: 'New Arrival',
      subtitle: 'AVIVEKY Streetwear & Graphic Tees 2026',
      badge_text: 'HOT DROPS',
      image_url: 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/Untitled_design_-_2024-12-27T174247.379.png?v=1737616864&width=1920',
      mobile_image_url: 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/Untitled_design_-_2025-01-03T192419.290.png?v=1737616864&width=750',
      button_text: 'Shop Collection',
      button_link: '/collections/oversized-t-shirts',
      text_alignment: 'left',
      display_order: 1,
      is_active: true,
    },
    {
      id: 'slide-2',
      title: 'High-Top Design',
      subtitle: 'Exclusive Heavyweight Streetwear & Anime Graphic Tees',
      badge_text: 'LIMITED EDITION',
      image_url: 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/Untitled_design_-_2024-12-27T173455.563.png?v=1737616950&width=1920',
      mobile_image_url: 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/Untitled_design_-_2025-01-03T192610.017.png?v=1737617018&width=750',
      button_text: 'Shop Collection',
      button_link: '/collections/t-shirts',
      text_alignment: 'left',
      display_order: 2,
      is_active: true,
    },
    {
      id: 'slide-3',
      title: 'Super Comfort',
      subtitle: 'Engineered Luxury Combed Cotton Plain T-Shirts',
      badge_text: 'SUPREME SOFTNESS',
      image_url: 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/Untitled_design_83.png?v=1737617049&width=1920',
      mobile_image_url: 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/Untitled_design_78.png?v=1737617050&width=750',
      button_text: 'Shop Collection',
      button_link: '/collections/plain-t-shirts',
      text_alignment: 'left',
      display_order: 3,
      is_active: true,
    },
  ];

  const activeSlides: ExtendedHeroSlide[] = slides.length > 0
    ? slides.filter(s => s.is_active).map((s, idx) => ({
        ...s,
        mobile_image_url: defaultSlides[idx % defaultSlides.length]?.mobile_image_url,
      }))
    : defaultSlides;

  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (activeSlides.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % activeSlides.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [activeSlides.length, isPaused]);

  if (activeSlides.length === 0) return null;
  const slide = activeSlides[current];

  return (
    <section
      className="relative w-full h-[75vh] sm:h-[80vh] lg:h-screen min-h-[520px] bg-[#f5f5f5] overflow-hidden group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Slides */}
      {activeSlides.map((s, index) => (
        <div
          key={s.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === current ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          {/* Desktop Image */}
          <div className="hidden sm:block absolute inset-0">
            <Image
              src={s.image_url}
              alt={s.title}
              fill
              sizes="100vw"
              priority={index === 0}
              className="object-cover object-center"
            />
          </div>

          {/* Mobile Image (Portrait Crop exact like Shopify) */}
          <div className="sm:hidden absolute inset-0">
            <Image
              src={s.mobile_image_url || s.image_url}
              alt={s.title}
              fill
              sizes="100vw"
              priority={index === 0}
              className="object-cover object-center"
            />
          </div>
        </div>
      ))}

      {/* Text Box — bottom-left desktop, centered overlay on mobile, semi-transparent white */}
      <div className="absolute inset-0 z-20 flex items-end sm:items-end justify-center sm:justify-start pointer-events-none p-4 sm:p-8 lg:p-12">
        <div className="pointer-events-auto w-full sm:w-auto sm:max-w-sm bg-white/90 backdrop-blur-md p-5 sm:p-6 rounded-[8px] shadow-lg text-center sm:text-left">
          {slide.badge_text && (
            <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-[#d0473e] mb-1.5 sm:mb-2">
              {slide.badge_text}
            </span>
          )}

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#111111] leading-tight mb-2 font-sans uppercase">
            {slide.title}
          </h1>

          {slide.subtitle && (
            <p className="text-xs sm:text-sm text-[#444444] font-normal leading-relaxed mb-4">
              {slide.subtitle}
            </p>
          )}

          <Link
            href={slide.button_link || '/collections/all'}
            className="inline-flex items-center justify-center w-full sm:w-auto px-7 py-3 bg-[#111111] text-white text-xs uppercase tracking-[0.15em] font-semibold transition-all duration-300 rounded-full hover:bg-[#d0473e] shadow-md"
          >
            {slide.button_text || 'Shop Collection'}
          </Link>
        </div>
      </div>

      {/* Navigation Arrows — circular, hidden on small screens */}
      {activeSlides.length > 1 && (
        <>
          <button
            onClick={() => setCurrent((prev) => (prev - 1 + activeSlides.length) % activeSlides.length)}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/90 text-[#111111] hover:bg-white hidden sm:flex items-center justify-center transition-all duration-300 opacity-0 group-hover:opacity-100 shadow-md"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setCurrent((prev) => (prev + 1) % activeSlides.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/90 text-[#111111] hover:bg-white hidden sm:flex items-center justify-center transition-all duration-300 opacity-0 group-hover:opacity-100 shadow-md"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-3 right-4 sm:bottom-5 sm:right-6 z-30 flex items-center gap-1.5">
            {activeSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrent(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === current ? 'w-6 bg-[#111111]' : 'w-2 bg-[#111111]/30 hover:bg-[#111111]/60'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
