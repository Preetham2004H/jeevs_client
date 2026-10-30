'use client';

import React, { useState } from 'react';
import { X, Ruler, CheckCircle2, Info } from 'lucide-react';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  productType?: string;
}

export function SizeGuideModal({ isOpen, onClose, productType = 'Hoodie & T-Shirt' }: SizeGuideModalProps) {
  const [unit, setUnit] = useState<'inches' | 'cm'>('inches');

  if (!isOpen) return null;

  const measurements = unit === 'inches' ? [
    { size: 'S', chest: '38" - 40"', length: '27.5"', shoulder: '18.5"', sleeve: '24.5"' },
    { size: 'M', chest: '40" - 42"', length: '28.5"', shoulder: '19.5"', sleeve: '25.0"' },
    { size: 'L', chest: '42" - 44"', length: '29.5"', shoulder: '20.5"', sleeve: '25.5"' },
    { size: 'XL', chest: '44" - 46"', length: '30.5"', shoulder: '21.5"', sleeve: '26.0"' },
    { size: 'XXL', chest: '46" - 48"', length: '31.5"', shoulder: '22.5"', sleeve: '26.5"' },
  ] : [
    { size: 'S', chest: '96 - 101 cm', length: '70 cm', shoulder: '47 cm', sleeve: '62 cm' },
    { size: 'M', chest: '101 - 106 cm', length: '72 cm', shoulder: '49 cm', sleeve: '63 cm' },
    { size: 'L', chest: '106 - 112 cm', length: '75 cm', shoulder: '52 cm', sleeve: '65 cm' },
    { size: 'XL', chest: '112 - 117 cm', length: '77 cm', shoulder: '55 cm', sleeve: '66 cm' },
    { size: 'XXL', chest: '117 - 122 cm', length: '80 cm', shoulder: '57 cm', sleeve: '67 cm' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-white shadow-2xl border border-zinc-200 overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-[#FAF8F5]">
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-black" />
            <h3 className="font-serif text-lg font-semibold text-zinc-900">
              AVIVEKY Size &amp; Fit Guide
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-black hover:bg-zinc-200/60 rounded-full transition-colors"
            aria-label="Close size guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Unit Toggle & Description */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-zinc-400 block">
                Garment Category
              </span>
              <span className="text-xs font-semibold uppercase text-zinc-900 tracking-wider">
                Heavyweight Drop-Shoulder &amp; Boxy Fit
              </span>
            </div>

            {/* Switch Inches / CM */}
            <div className="flex items-center border border-zinc-300 p-0.5 rounded-full bg-zinc-50">
              <button
                type="button"
                onClick={() => setUnit('inches')}
                className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider rounded-full transition-all ${
                  unit === 'inches' ? 'bg-[#0E0E0E] text-white shadow-xs' : 'text-zinc-600 hover:text-black'
                }`}
              >
                Inches
              </button>
              <button
                type="button"
                onClick={() => setUnit('cm')}
                className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider rounded-full transition-all ${
                  unit === 'cm' ? 'bg-[#0E0E0E] text-white shadow-xs' : 'text-zinc-600 hover:text-black'
                }`}
              >
                CM
              </button>
            </div>
          </div>

          {/* Measurements Table */}
          <div className="overflow-x-auto border border-zinc-200 rounded-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] border-b border-zinc-200 text-[10px] uppercase tracking-wider font-bold text-zinc-700">
                <tr>
                  <th className="py-2.5 px-3">Size</th>
                  <th className="py-2.5 px-3">Chest</th>
                  <th className="py-2.5 px-3">Length</th>
                  <th className="py-2.5 px-3">Shoulder</th>
                  <th className="py-2.5 px-3">Sleeve</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 font-mono">
                {measurements.map((m) => (
                  <tr key={m.size} className="hover:bg-zinc-50 transition-colors">
                    <td className="py-2.5 px-3 font-sans font-bold text-zinc-950 bg-zinc-50/50">{m.size}</td>
                    <td className="py-2.5 px-3 text-zinc-700">{m.chest}</td>
                    <td className="py-2.5 px-3 text-zinc-700">{m.length}</td>
                    <td className="py-2.5 px-3 text-zinc-700">{m.shoulder}</td>
                    <td className="py-2.5 px-3 text-zinc-700">{m.sleeve}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Fit Advice Note */}
          <div className="p-3 bg-amber-50/60 border border-amber-200 text-amber-900 text-xs rounded-xs space-y-1">
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px]">
              <Info className="w-3.5 h-3.5 text-amber-700" />
              <span>Tailoring Fit Recommendation</span>
            </div>
            <p className="text-[11px] leading-relaxed text-amber-800">
              Our streetwear garments are cut for a relaxed, architectural oversized drape. Order your standard size for the intended streetwear aesthetic, or size down if you prefer a slim tailored fit.
            </p>
          </div>

          {/* How to Measure Checklist */}
          <div className="space-y-2 pt-1 border-t border-zinc-100 text-xs text-zinc-600">
            <h4 className="font-bold uppercase tracking-wider text-[10px] text-zinc-800">
              How to Measure at Home
            </h4>
            <ul className="space-y-1.5 text-[11px] list-disc list-inside text-zinc-600">
              <li><strong>Chest:</strong> Measure around the fullest part of your chest, keeping tape horizontal.</li>
              <li><strong>Length:</strong> Measure from the highest point of the shoulder down to the hem.</li>
              <li><strong>Shoulder:</strong> Measure straight across the back from shoulder point to shoulder point.</li>
            </ul>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 bg-[#0E0E0E] text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-zinc-800 transition-colors"
          >
            Understood &amp; Return to Garment
          </button>
        </div>
      </div>
    </div>
  );
}
