'use client';

import React, { useState, useRef } from 'react';
import { ArrowLeft, X, Sparkles, ShoppingBag } from 'lucide-react';

export interface GarmentMeasurement {
  size: string;
  chestIn: string;
  lengthIn: string;
  shoulderIn: string;
  chestCm: string;
  lengthCm: string;
  shoulderCm: string;
}

export const GARMENT_MEASUREMENTS: GarmentMeasurement[] = [
  { size: 'S', chestIn: '44.0', lengthIn: '28.0', shoulderIn: '21.75', chestCm: '111.8', lengthCm: '71.1', shoulderCm: '55.2' },
  { size: 'M', chestIn: '46.0', lengthIn: '28.5', shoulderIn: '22.5', chestCm: '116.8', lengthCm: '72.4', shoulderCm: '57.2' },
  { size: 'L', chestIn: '48.0', lengthIn: '29.0', shoulderIn: '23.25', chestCm: '121.9', lengthCm: '73.7', shoulderCm: '59.1' },
  { size: 'XL', chestIn: '50.0', lengthIn: '29.5', shoulderIn: '24.0', chestCm: '127.0', lengthCm: '74.9', shoulderCm: '61.0' },
  { size: 'XXL', chestIn: '52.0', lengthIn: '30.0', shoulderIn: '24.75', chestCm: '132.1', lengthCm: '76.2', shoulderCm: '62.9' },
];

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  productType?: string;
  selectedSize?: string;
  onSelectSize?: (size: string) => void;
  onAddToCart?: () => void;
  isOutOfStock?: boolean;
  unavailableSizes?: string[];
  sellerName?: string;
}

export function SizeGuideModal({
  isOpen,
  onClose,
  selectedSize = 'M',
  onSelectSize,
  onAddToCart,
  isOutOfStock = false,
  unavailableSizes = [],
  sellerName = 'AVIVEKY Atelier',
}: SizeGuideModalProps) {
  const [activeTab, setActiveTab] = useState<'chart' | 'measure'>('chart');
  const [unit, setUnit] = useState<'in' | 'cm'>('in');
  const [showWhyFit, setShowWhyFit] = useState(false);

  const chartSectionRef = useRef<HTMLDivElement>(null);
  const measureSectionRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const activeRow =
    GARMENT_MEASUREMENTS.find((m) => m.size.toUpperCase() === selectedSize?.toUpperCase()) ||
    GARMENT_MEASUREMENTS[1];

  const handleTabSwitch = (tab: 'chart' | 'measure') => {
    setActiveTab(tab);
    if (tab === 'measure' && measureSectionRef.current) {
      measureSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (tab === 'chart' && chartSectionRef.current) {
      chartSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center sm:p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-white sm:rounded-xl rounded-t-2xl shadow-2xl border border-zinc-200 flex flex-col max-h-[92vh] overflow-hidden animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-100 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-zinc-700 hover:text-black rounded-full hover:bg-zinc-100 transition-colors"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h3 className="font-sans text-base font-bold text-zinc-900 tracking-tight">
              Size Chart
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-black hover:bg-zinc-100 rounded-full transition-colors"
            aria-label="Close size chart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-Tab Navigation */}
        <div className="grid grid-cols-2 border-b border-zinc-200 bg-white shrink-0">
          <button
            type="button"
            onClick={() => handleTabSwitch('chart')}
            className={`py-3 text-xs sm:text-sm font-semibold transition-colors relative ${
              activeTab === 'chart' ? 'text-zinc-950' : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            Size Chart
            {activeTab === 'chart' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#E11D48] rounded-t-full" />
            )}
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch('measure')}
            className={`py-3 text-xs sm:text-sm font-semibold transition-colors relative ${
              activeTab === 'measure' ? 'text-zinc-950' : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            How to measure
            {activeTab === 'measure' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#E11D48] rounded-t-full" />
            )}
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 bg-white">
          {/* Size Suggestion Banner */}
          <div ref={chartSectionRef} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#1E1B4B]">
                We Suggest Size {activeRow.size}
              </span>
              <button
                type="button"
                onClick={() => setShowWhyFit((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#312E81] text-xs font-semibold transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#4338CA] fill-[#4338CA]" />
                <span>Why {activeRow.size} for me?</span>
              </button>
            </div>

            {showWhyFit && (
              <div className="p-3 rounded-lg bg-[#F5F7FF] border border-indigo-100 text-[11px] text-zinc-700 leading-relaxed animate-in fade-in duration-150">
                <strong className="text-[#1E1B4B]">Size {activeRow.size} Fit Profile:</strong> Designed with an architectural relaxed chest of{' '}
                <strong>{unit === 'in' ? `${activeRow.chestIn} in` : `${activeRow.chestCm} cm`}</strong> and front length of{' '}
                <strong>{unit === 'in' ? `${activeRow.lengthIn} in` : `${activeRow.lengthCm} cm`}</strong>. True to standard Indian streetwear sizing with an intentional drop-shoulder drape.
              </div>
            )}
          </div>

          {/* Unit Selector Header */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-zinc-900">Select size in</span>
            <div className="inline-flex items-center bg-zinc-100 p-0.5 rounded-full border border-zinc-200">
              <button
                type="button"
                onClick={() => setUnit('in')}
                className={`px-4 py-1 text-xs font-semibold rounded-full transition-all ${
                  unit === 'in'
                    ? 'bg-[#18181B] text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                in
              </button>
              <button
                type="button"
                onClick={() => setUnit('cm')}
                className={`px-4 py-1 text-xs font-semibold rounded-full transition-all ${
                  unit === 'cm'
                    ? 'bg-[#18181B] text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                cm
              </button>
            </div>
          </div>

          {/* Interactive Radio Measurement Table */}
          <div className="border-t border-b border-zinc-200 -mx-4">
            <table className="w-full text-center text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium text-zinc-600">
                <tr>
                  <th className="py-3 pl-4 pr-1 w-10"></th>
                  <th className="py-3 px-2 font-semibold">Size</th>
                  <th className="py-3 px-2 font-semibold">Chest ({unit})</th>
                  <th className="py-3 px-2 font-semibold">
                    Front Length<br />({unit})
                  </th>
                  <th className="py-3 px-2 pr-4 font-semibold">
                    Across<br />Shoulder ({unit})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {GARMENT_MEASUREMENTS.map((m) => {
                  const isRowSelected = m.size.toUpperCase() === selectedSize?.toUpperCase();
                  const isRowUnavailable = unavailableSizes.some(
                    (u) => u.toUpperCase() === m.size.toUpperCase()
                  );

                  return (
                    <tr
                      key={m.size}
                      onClick={() => onSelectSize?.(m.size)}
                      className={`cursor-pointer transition-colors ${
                        isRowSelected ? 'bg-rose-50/40' : 'hover:bg-zinc-50'
                      }`}
                    >
                      <td className="py-3.5 pl-4 pr-1">
                        <div className="flex items-center justify-center">
                          <span
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                              isRowSelected
                                ? 'border-[#E11D48]'
                                : 'border-zinc-400'
                            }`}
                          >
                            {isRowSelected && (
                              <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48]" />
                            )}
                          </span>
                        </div>
                      </td>
                      <td
                        className={`py-3.5 px-2 ${
                          isRowSelected ? 'font-bold text-zinc-950' : 'font-medium text-zinc-700'
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          <span>{m.size}</span>
                          {isRowUnavailable && (
                            <span className="text-[9px] text-rose-500 font-semibold uppercase">
                              Out of Stock
                            </span>
                          )}
                        </div>
                      </td>
                      <td
                        className={`py-3.5 px-2 tabular-nums ${
                          isRowSelected ? 'font-bold text-zinc-950' : 'text-zinc-600'
                        }`}
                      >
                        {unit === 'in' ? m.chestIn : m.chestCm}
                      </td>
                      <td
                        className={`py-3.5 px-2 tabular-nums ${
                          isRowSelected ? 'font-bold text-zinc-950' : 'text-zinc-600'
                        }`}
                      >
                        {unit === 'in' ? m.lengthIn : m.lengthCm}
                      </td>
                      <td
                        className={`py-3.5 px-2 pr-4 tabular-nums ${
                          isRowSelected ? 'font-bold text-zinc-950' : 'text-zinc-600'
                        }`}
                      >
                        {unit === 'in' ? m.shoulderIn : m.shoulderCm}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Seller / Atelier Card */}
          <div className="px-4 py-3 rounded-xl border border-zinc-200 bg-white flex items-center gap-2 text-xs">
            <span className="font-bold text-zinc-900">Seller</span>
            <span className="text-zinc-600 font-medium">{sellerName}</span>
          </div>

          {/* How to measure SVG Diagram */}
          <div ref={measureSectionRef} className="space-y-3 pt-1">
            <h4 className="text-sm font-bold text-zinc-900">How to measure</h4>
            <div className="bg-[#F5F5F5] rounded-xl p-4 flex items-center justify-center border border-zinc-200/70">
              <svg
                viewBox="0 0 360 280"
                className="w-full max-w-[320px] h-auto select-none"
                aria-label="How to measure t-shirt diagram"
              >
                {/* T-Shirt Outline */}
                <path
                  d="M140 36 C152 50, 208 50, 220 36 L248 48 L286 98 L254 122 L236 96 L236 244 C200 254, 160 254, 124 244 L124 96 L106 122 L74 98 L112 48 Z"
                  fill="#FFFFFF"
                  stroke="#3F3F46"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                {/* Collar inner curve */}
                <path
                  d="M140 36 C155 56, 205 56, 220 36"
                  fill="none"
                  stroke="#3F3F46"
                  strokeWidth="1.4"
                />
                <path
                  d="M144 39 C158 46, 202 46, 216 39"
                  fill="none"
                  stroke="#71717A"
                  strokeWidth="1"
                />

                {/* Collar Measurement */}
                <ellipse
                  cx="180"
                  cy="42"
                  rx="34"
                  ry="8"
                  fill="none"
                  stroke="#65A30D"
                  strokeWidth="1.8"
                  strokeDasharray="3 3"
                />
                <polyline points="146,40 120,26 56,26" fill="none" stroke="#A1A1AA" strokeWidth="1" />
                <text x="16" y="30" fontSize="11" fontWeight="600" fill="#27272A">
                  Collar
                </text>

                {/* Across Shoulder Measurement */}
                <line
                  x1="112"
                  y1="52"
                  x2="248"
                  y2="52"
                  stroke="#65A30D"
                  strokeWidth="1.8"
                  strokeDasharray="3 3"
                />
                <polyline points="248,52 248,26 286,26" fill="none" stroke="#A1A1AA" strokeWidth="1" />
                <text x="290" y="23" fontSize="11" fontWeight="600" fill="#27272A">
                  Across
                </text>
                <text x="290" y="35" fontSize="11" fontWeight="600" fill="#27272A">
                  Shoulder
                </text>

                {/* Chest Measurement */}
                <ellipse
                  cx="180"
                  cy="115"
                  rx="56"
                  ry="16"
                  fill="none"
                  stroke="#65A30D"
                  strokeWidth="1.8"
                  strokeDasharray="3 3"
                />
                <line x1="124" y1="115" x2="56" y2="115" stroke="#A1A1AA" strokeWidth="1" />
                <text x="16" y="119" fontSize="11" fontWeight="600" fill="#27272A">
                  Chest
                </text>

                {/* Sleeve Length Measurement */}
                <line
                  x1="250"
                  y1="54"
                  x2="282"
                  y2="98"
                  stroke="#65A30D"
                  strokeWidth="1.8"
                  strokeDasharray="3 3"
                />
                <line x1="270" y1="82" x2="292" y2="82" stroke="#A1A1AA" strokeWidth="1" />
                <text x="295" y="79" fontSize="11" fontWeight="600" fill="#27272A">
                  Sleeve
                </text>
                <text x="295" y="91" fontSize="11" fontWeight="600" fill="#27272A">
                  Length
                </text>

                {/* Waist Measurement */}
                <ellipse
                  cx="180"
                  cy="214"
                  rx="56"
                  ry="14"
                  fill="none"
                  stroke="#65A30D"
                  strokeWidth="1.8"
                  strokeDasharray="3 3"
                />
                <line x1="124" y1="214" x2="56" y2="214" stroke="#A1A1AA" strokeWidth="1" />
                <text x="16" y="218" fontSize="11" fontWeight="600" fill="#27272A">
                  Waist
                </text>

                {/* Length Measurement (vertical) */}
                <line
                  x1="150"
                  y1="46"
                  x2="150"
                  y2="249"
                  stroke="#65A30D"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <polygon points="150,43 146,51 154,51" fill="#65A30D" />
                <polygon points="150,252 146,244 154,244" fill="#65A30D" />
                <text x="150" y="268" textAnchor="middle" fontSize="11" fontWeight="600" fill="#27272A">
                  Length
                </text>
              </svg>
            </div>
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div className="p-3.5 border-t border-zinc-200 bg-white shrink-0">
          {onAddToCart ? (
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => {
                if (!isOutOfStock) {
                  onAddToCart();
                  onClose();
                }
              }}
              className={`w-full py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${
                isOutOfStock
                  ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
                  : 'bg-[#0E0E0E] hover:bg-zinc-800 text-white active:scale-[0.99]'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {isOutOfStock
                  ? `Size ${selectedSize} Out of Stock`
                  : `Add to Bag (Size ${selectedSize})`}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3.5 rounded-xl bg-[#0E0E0E] hover:bg-zinc-800 text-white text-sm font-bold transition-colors"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
