'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, X, Copy, Check, Gift, RotateCw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SpinWheelConfig, SpinWheelSlice } from '@/lib/types';
import { useToast } from '@/context/toast-context';
import { useCart } from '@/context/cart-context';

const STORAGE_KEY = 'aviveky_spin_wheel_result';

export function SpinWheelGraphic({
  slices,
  rotation,
  isSpinning,
  size = 300,
}: {
  slices: SpinWheelSlice[];
  rotation: number;
  isSpinning: boolean;
  size?: number;
}) {
  const count = Math.max(2, slices.length);
  const sliceAngle = 360 / count;
  const radius = 140;
  const center = 150;

  const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const describeArc = (i: number) => {
    const startAngle = i * sliceAngle;
    const endAngle = (i + 1) * sliceAngle;
    const start = polarToCartesian(center, center, radius, endAngle);
    const end = polarToCartesian(center, center, radius, startAngle);
    const largeArcFlag = sliceAngle <= 180 ? '0' : '1';
    return [
      'M', center, center,
      'L', start.x, start.y,
      'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      'Z',
    ].join(' ');
  };

  return (
    <div className="relative inline-flex items-center justify-center select-none" style={{ width: size, height: size }}>
      {/* Top Pointer */}
      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 drop-shadow-md">
        <svg width="28" height="28" viewBox="0 0 28 28">
          <polygon points="14,26 2,4 26,4" fill="#C5A880" stroke="#0C1427" strokeWidth="2" />
        </svg>
      </div>

      {/* Outer Rim Glow */}
      <div className="w-full h-full rounded-full p-1.5 bg-gradient-to-br from-[#C5A880] via-[#F3E5D0] to-[#8B6B38] shadow-2xl">
        <div
          className="w-full h-full rounded-full overflow-hidden bg-[#0C1427]"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning ? 'transform 4.6s cubic-bezier(0.12, 0.85, 0.18, 1)' : 'none',
          }}
        >
          <svg viewBox="0 0 300 300" className="w-full h-full">
            {slices.map((slice, i) => {
              const midAngle = i * sliceAngle + sliceAngle / 2;
              const textPos = polarToCartesian(center, center, radius * 0.64, midAngle);
              return (
                <g key={slice.id || i}>
                  <path
                    d={describeArc(i)}
                    fill={slice.color || '#0C1427'}
                    stroke="#C5A880"
                    strokeWidth="1.2"
                  />
                  <text
                    x={textPos.x}
                    y={textPos.y}
                    fill={slice.text_color || '#FFFFFF'}
                    fontSize={count > 7 ? '10' : '11.5'}
                    fontWeight="700"
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${midAngle - 90}, ${textPos.x}, ${textPos.y})`}
                    style={{ letterSpacing: '0.06em' }}
                  >
                    {slice.label.length > 13 ? `${slice.label.slice(0, 12)}…` : slice.label}
                  </text>
                </g>
              );
            })}
            {/* Center Hub */}
            <circle cx={center} cy={center} r="22" fill="#0C1427" stroke="#C5A880" strokeWidth="3" />
            <circle cx={center} cy={center} r="8" fill="#C5A880" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function SpinWheelWidget() {
  const { success, error } = useToast();
  const { applyCoupon } = useCart();

  const [config, setConfig] = useState<SpinWheelConfig | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonSlice, setWonSlice] = useState<SpinWheelSlice | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetch('/api/spin-wheel', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (mounted && data.success && data.active && data.config) {
          setConfig(data.config);
        }
      })
      .catch(() => {});

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setWonSlice(JSON.parse(saved));
      }
    } catch {}

    return () => {
      mounted = false;
    };
  }, []);

  if (!config || !config.is_active || !config.slices?.length) {
    return null;
  }

  const handleSpin = async () => {
    if (isSpinning || wonSlice) return;
    setIsSpinning(true);

    try {
      const res = await fetch('/api/spin-wheel', { method: 'POST' });
      const data = await res.json();
      if (!data.success || typeof data.winningIndex !== 'number') {
        error('Spin Unavailable', data.message || 'Could not spin right now.');
        setIsSpinning(false);
        return;
      }

      const sliceAngle = 360 / config.slices.length;
      const targetCenter = data.winningIndex * sliceAngle + sliceAngle / 2;
      const jitter = (Math.random() - 0.5) * (sliceAngle * 0.35);
      const stopAngle = 360 - targetCenter + jitter;
      const totalRotation = rotation + 360 * 6 + ((stopAngle - (rotation % 360) + 360) % 360);

      setRotation(totalRotation);

      setTimeout(() => {
        setIsSpinning(false);
        setWonSlice(data.slice);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data.slice));
        } catch {}

        if (data.slice.is_win && data.slice.coupon_code) {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
          success('Privilege Unlocked!', `You won ${data.slice.label}!`);
        }
      }, 4700);
    } catch {
      error('Error', 'Unable to spin the wheel right now.');
      setIsSpinning(false);
    }
  };

  const handleCopyAndApply = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}

    const res = await applyCoupon(code);
    if (res.success) {
      success('Coupon Applied', `${code} copied & applied to your bag!`);
    } else {
      success('Code Copied', `${code} copied to clipboard!`);
    }
  };

  return (
    <>
      {/* Floating Bottom-Left Trigger Pill */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 sm:bottom-6 left-4 sm:left-6 z-40 group flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-[#0C1427] hover:bg-[#18233E] text-white border border-[#C5A880]/60 shadow-2xl transition-all hover:scale-105 active:scale-95"
        aria-label="Open Spin and Win"
      >
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#C5A880] to-[#8B6B38] flex items-center justify-center text-[#0C1427] shrink-0">
          <Gift className="w-3.5 h-3.5" />
        </div>
        <div className="text-left pr-1">
          <span className="text-[9px] uppercase tracking-[0.22em] text-[#C5A880] font-bold block leading-none">
            Privilege
          </span>
          <span className="text-xs font-serif font-medium text-white block mt-0.5">
            {wonSlice?.coupon_code ? `Won: ${wonSlice.coupon_code}` : config.trigger_label || 'Spin & Win'}
          </span>
        </div>
      </button>

      {/* Spin Wheel Modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => !isSpinning && setIsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-[#FAF8F5] border border-[#C5A880]/50 rounded-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
          >
            {/* Header */}
            <div className="bg-[#0C1427] text-white px-6 py-4 flex items-center justify-between border-b border-[#C5A880]/30">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C5A880]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F3E5D0]">
                  {config.title}
                </span>
              </div>
              {!isSpinning && (
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-zinc-400 hover:text-white rounded-full transition-colors"
                  aria-label="Close spin wheel"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="p-6 flex flex-col items-center text-center space-y-5">
              <p className="text-xs text-zinc-600 leading-relaxed max-w-xs">
                {config.subtitle}
              </p>

              {/* Wheel */}
              <SpinWheelGraphic
                slices={config.slices}
                rotation={rotation}
                isSpinning={isSpinning}
                size={280}
              />

              {/* Result or Spin CTA */}
              {wonSlice ? (
                <div className="w-full p-4 bg-white border border-[#C5A880]/60 rounded-sm shadow-sm space-y-3 animate-in fade-in slide-in-from-bottom-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#8B6B38] block">
                    {wonSlice.is_win ? 'Congratulations! Privilege Unlocked' : 'Spin Complete'}
                  </span>
                  <h3 className="font-serif text-xl text-zinc-900 font-semibold">
                    {wonSlice.label}
                  </h3>
                  {wonSlice.description && (
                    <p className="text-xs text-zinc-600">{wonSlice.description}</p>
                  )}

                  {wonSlice.coupon_code && (
                    <div className="flex items-center justify-between gap-2 p-2.5 bg-[#FAF8F5] border border-dashed border-[#0C1427]/40 rounded-xs">
                      <span className="font-mono font-bold text-sm tracking-widest text-[#0C1427] pl-2">
                        {wonSlice.coupon_code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyAndApply(wonSlice.coupon_code)}
                        className="px-3.5 py-1.5 bg-[#0C1427] hover:bg-[#1B2541] text-white text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? 'Copied!' : 'Copy & Apply'}</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleSpin}
                  className="w-full py-3.5 bg-[#0C1427] hover:bg-[#1B2541] disabled:opacity-60 text-white text-xs uppercase tracking-[0.22em] font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
                  <span>{isSpinning ? 'Spinning the Wheel...' : 'Spin Now for Deal'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
