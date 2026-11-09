'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { DealOfTheWeekConfig } from '@/lib/types';

interface DealOfTheWeekBannerProps {
  config?: DealOfTheWeekConfig;
}

export function DealOfTheWeekBanner({ config }: DealOfTheWeekBannerProps) {
  if (config && config.is_active === false) return null;

  const eyebrow = config?.eyebrow || 'DEAL OF THE WEEK';
  const title = config?.title || 'HOT SALE OFFER 50%OFF';
  const subtitle = config?.subtitle || 'Explore our considered collection for the new season.';
  const statusText = config?.status_text || 'Time expired';
  const buttonText = config?.button_text || 'Get at Only RS. 1,299.00';
  const productLink = config?.product_link || '/collections/all';
  const desktopImage = config?.desktop_image || 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/Untitled_design_-_2024-12-13T160001.490.png?v=1737620630&width=1920';
  const mobileImage = config?.mobile_image || 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/HOODIS_1.png?v=1737620630&width=720';

  return (
    <section className="relative w-full bg-[#EAE8E6] overflow-hidden">
      {/* =========================================================================
          DESKTOP VIEW (>= 768px): Wide Banner with Left Text Overlay
          ========================================================================= */}
      <div className="hidden md:block relative w-full h-[500px] lg:h-[600px] xl:h-[640px]">
        {/* Desktop Background Image */}
        <Image
          src={desktopImage}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-right lg:object-center"
        />

        {/* Desktop Left Text Overlay */}
        <div className="absolute inset-0 z-10 flex items-center">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 w-full">
            <div className="max-w-lg space-y-4">
              <span className="text-[13px] font-bold uppercase tracking-[0.25em] text-[#111111] block">
                {eyebrow}
              </span>

              <h2 className="text-3xl lg:text-5xl font-semibold uppercase tracking-tight text-[#111111] leading-tight font-sans">
                {title}
              </h2>

              <p className="text-sm lg:text-base text-[#444444] font-normal leading-relaxed">
                {subtitle}
              </p>

              {statusText && (
                <div className="pt-1">
                  <span className="text-sm font-medium text-zinc-500 block">
                    {statusText}
                  </span>
                </div>
              )}

              <div className="pt-2">
                <Link
                  href={productLink}
                  className="inline-flex items-center justify-center px-8 py-3.5 bg-[#111111] hover:bg-[#d0473e] text-white text-[13px] font-semibold tracking-wider uppercase rounded-full shadow-lg transition-all duration-300"
                >
                  {buttonText}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          MOBILE VIEW (< 768px): Dedicated Portrait Image on Top + Centered Content Below
          (Exact Shopify Glozin 'text-below-mb' behavior)
          ========================================================================= */}
      <div className="md:hidden flex flex-col w-full bg-[#EAE8E6]">
        {/* Mobile Portrait Image */}
        <div className="relative w-full aspect-[0.778] max-h-[460px] overflow-hidden">
          <Image
            src={mobileImage}
            alt={`${title} - Mobile`}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        {/* Mobile Content Block Below Image */}
        <div className="p-6 text-center space-y-3.5 bg-[#EAE8E6]">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#111111] block">
            {eyebrow}
          </span>

          <h2 className="text-2xl sm:text-3xl font-semibold uppercase tracking-tight text-[#111111] leading-tight font-sans">
            {title}
          </h2>

          <p className="text-sm text-[#444444] leading-relaxed max-w-sm mx-auto">
            {subtitle}
          </p>

          {statusText && (
            <div className="pt-0.5">
              <span className="text-xs font-medium text-zinc-500 block">
                {statusText}
              </span>
            </div>
          )}

          <div className="pt-2">
            <Link
              href={productLink}
              className="w-full inline-flex items-center justify-center py-3.5 px-6 bg-[#111111] hover:bg-[#d0473e] text-white text-xs font-semibold tracking-wider uppercase rounded-full shadow-md transition-all active:scale-98"
            >
              {buttonText}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
