'use client';

import React from 'react';
import { Truck, Headphones, RotateCcw, ShieldCheck } from 'lucide-react';
import { TrustPillar } from '@/lib/types';

interface TrustPillarsProps {
  pillars?: TrustPillar[];
}

export function TrustPillars({ pillars = [] }: TrustPillarsProps) {
  const defaultPillars: TrustPillar[] = [
    {
      id: 'tp-1',
      title: 'Free Shipping',
      description: 'Free shipping on all India order or order above ₹499.00',
      icon_name: 'Truck',
      display_order: 1,
      is_active: true,
    },
    {
      id: 'tp-2',
      title: 'Support Online',
      description: 'We support customers 24/7, send questions we will solve for you immediately.',
      icon_name: 'Headphones',
      display_order: 2,
      is_active: true,
    },
    {
      id: 'tp-3',
      title: 'PREMIUM ATELIER QUALITY',
      description: 'Engineered with 380 GSM fleece and 240 GSM combed cotton. Built for daily comfort.',
      icon_name: 'ShieldCheck',
      display_order: 3,
      is_active: true,
    },
    {
      id: 'tp-4',
      title: '100% PAYMENT SECURE',
      description: 'We ensure secure payment with Gpay, Paytm, UPI, Cards & Netbanking.',
      icon_name: 'ShieldCheck',
      display_order: 4,
      is_active: true,
    },
  ];

  const activePillars = pillars.length > 0 ? pillars.filter(p => p.is_active) : defaultPillars;

  const getIcon = (iconName?: string) => {
    const norm = (iconName || '').toLowerCase();
    if (norm.includes('truck')) return <Truck className="w-5 h-5 text-[#111111]" />;
    if (norm.includes('headphone') || norm.includes('support')) return <Headphones className="w-5 h-5 text-[#111111]" />;
    if (norm.includes('rotate') || norm.includes('return')) return <RotateCcw className="w-5 h-5 text-[#111111]" />;
    return <ShieldCheck className="w-5 h-5 text-[#111111]" />;
  };

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-[#ebebeb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {activePillars.map((pillar) => (
            <div
              key={pillar.id}
              className="flex items-center gap-4 p-5 rounded-[10px] border border-[#ebebeb] hover:border-[#111111] transition-all bg-white shadow-xs"
            >
              <div className="w-12 h-12 rounded-full bg-[#f5f5f5] flex items-center justify-center shrink-0">
                {getIcon(pillar.icon || pillar.icon_name)}
              </div>
              <div className="space-y-0.5">
                <h4 className="text-[13px] font-semibold uppercase tracking-wider text-[#111111]">
                  {pillar.title}
                </h4>
                <p className="text-[12px] text-[#666666] leading-relaxed">
                  {pillar.subtitle || pillar.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
