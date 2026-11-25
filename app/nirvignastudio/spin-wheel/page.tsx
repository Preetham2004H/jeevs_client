'use client';

import React, { useEffect, useState, useMemo } from 'react';
import {
  Disc,
  Plus,
  Trash2,
  Save,
  Sparkles,
  RotateCw,
  CheckCircle2,
  Crown,
  Tag,
} from 'lucide-react';
import { SpinWheelConfig, SpinWheelSlice, Coupon } from '@/lib/types';
import { SpinWheelGraphic } from '@/components/shop/spin-wheel-modal';
import { useToast } from '@/context/toast-context';

const PRESET_COLORS = [
  { bg: '#0C1427', text: '#FFFFFF', name: 'Midnight Navy' },
  { bg: '#C5A880', text: '#0C1427', name: 'Atelier Gold' },
  { bg: '#18181B', text: '#FFFFFF', name: 'Obsidian' },
  { bg: '#7C2D12', text: '#FFFFFF', name: 'Bordeaux' },
  { bg: '#E5DDD0', text: '#0C1427', name: 'Sandstone' },
  { bg: '#F4F4F5', text: '#18181B', name: 'Alabaster' },
];

export default function AdminSpinWheelPage() {
  const { success, error } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [config, setConfig] = useState<SpinWheelConfig>({
    is_active: true,
    title: 'SPIN & UNLOCK PRIVILEGE',
    subtitle: 'Try your luck on the AVIVEKY Atelier Wheel for an instant exclusive discount on your order.',
    trigger_label: 'Spin & Win',
    slices: [],
  });

  // Live preview spin state
  const [previewRotation, setPreviewRotation] = useState(0);
  const [previewSpinning, setPreviewSpinning] = useState(false);
  const [previewResult, setPreviewResult] = useState<SpinWheelSlice | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch('/api/admin/spin-wheel', { cache: 'no-store' });
        const data = await res.json();
        if (data.success && data.config) {
          setConfig(data.config);
          setCoupons(data.coupons || []);
        } else {
          error('Error', data.message || 'Could not load Spin Wheel configuration.');
        }
      } catch {
        error('Error', 'Failed to connect to server.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalWeight = useMemo(() => {
    return config.slices.reduce((sum, s) => sum + Math.max(0, Number(s.weight || 0)), 0);
  }, [config.slices]);

  const mostOccurringSlice = useMemo(() => {
    if (!config.slices.length) return null;
    return config.slices.reduce((max, s) =>
      Number(s.weight || 0) > Number(max.weight || 0) ? s : max
    , config.slices[0]);
  }, [config.slices]);

  const handleSave = async () => {
    if (config.slices.length < 2) {
      error('Validation Error', 'Please keep at least 2 slices on the wheel.');
      return;
    }
    if (totalWeight <= 0) {
      error('Validation Error', 'Total occurrence weight must be greater than 0.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/spin-wheel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (data.success) {
        setConfig(data.config);
        success('Saved!', 'Spin Wheel deals & probabilities updated.');
      } else {
        error('Save Failed', data.message || 'Could not save Spin Wheel.');
      }
    } catch {
      error('Error', 'Network error while saving Spin Wheel.');
    } finally {
      setSaving(false);
    }
  };

  const updateSlice = (index: number, patch: Partial<SpinWheelSlice>) => {
    setConfig((prev) => {
      const next = [...prev.slices];
      next[index] = { ...next[index], ...patch };
      return { ...prev, slices: next };
    });
  };

  const addSlice = () => {
    const preset = PRESET_COLORS[config.slices.length % PRESET_COLORS.length];
    const newSlice: SpinWheelSlice = {
      id: `slice-${Date.now()}`,
      label: '10% OFF',
      coupon_code: coupons[0]?.code || 'AVIVEKY10',
      description: 'Special Spin Deal',
      weight: 10,
      color: preset.bg,
      text_color: preset.text,
      is_win: true,
    };
    setConfig((prev) => ({
      ...prev,
      slices: [...prev.slices, newSlice],
    }));
  };

  const removeSlice = (index: number) => {
    if (config.slices.length <= 2) {
      error('Minimum Slices', 'The wheel requires at least 2 slices.');
      return;
    }
    setConfig((prev) => ({
      ...prev,
      slices: prev.slices.filter((_, i) => i !== index),
    }));
  };

  const handleTestSpin = () => {
    if (previewSpinning || !config.slices.length || totalWeight <= 0) return;
    setPreviewSpinning(true);
    setPreviewResult(null);

    let rand = Math.random() * totalWeight;
    let winningIndex = 0;
    for (let i = 0; i < config.slices.length; i++) {
      const w = Math.max(0, Number(config.slices[i].weight || 0));
      if (rand < w) {
        winningIndex = i;
        break;
      }
      rand -= w;
    }

    const sliceAngle = 360 / config.slices.length;
    const targetCenter = winningIndex * sliceAngle + sliceAngle / 2;
    const stopAngle = 360 - targetCenter;
    const totalRotation =
      previewRotation + 360 * 5 + ((stopAngle - (previewRotation % 360) + 360) % 360);

    setPreviewRotation(totalRotation);
    setTimeout(() => {
      setPreviewSpinning(false);
      setPreviewResult(config.slices[winningIndex]);
    }, 4700);
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-zinc-500 font-serif">
        Loading Spin &amp; Win Wheel Manager...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#8B6B38]">
            <Disc className="w-4 h-4" />
            <span>Storefront Engagement</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-900 mt-1">
            Spin &amp; Win Deal Wheel
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Configure spin deals, attach coupon codes, and control which reward occurs most often.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 px-3.5 py-2 bg-white border border-zinc-200 rounded-md cursor-pointer select-none shadow-xs">
            <input
              type="checkbox"
              checked={config.is_active}
              onChange={(e) => setConfig({ ...config, is_active: e.target.checked })}
              className="w-4 h-4 accent-[#0C1427]"
            />
            <span className="text-xs font-semibold text-zinc-800">
              {config.is_active ? 'Active on Store' : 'Hidden'}
            </span>
          </label>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="px-5 py-2.5 bg-[#0C1427] hover:bg-[#1B2541] text-white text-xs font-bold uppercase tracking-wider rounded-md flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Most Occurring Highlight Banner */}
      {mostOccurringSlice && totalWeight > 0 && (
        <div className="p-4 bg-gradient-to-r from-[#0C1427] to-[#1A2642] text-white rounded-md border border-[#C5A880]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#C5A880]/20 border border-[#C5A880] flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-[#C5A880]" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A880] font-bold block">
                Most Occurring Outcome When Spinning
              </span>
              <p className="text-sm font-semibold text-white">
                {mostOccurringSlice.label}{' '}
                {mostOccurringSlice.coupon_code && (
                  <span className="font-mono text-xs bg-white/10 px-2 py-0.5 rounded-xs ml-1">
                    {mostOccurringSlice.coupon_code}
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-2xl font-mono font-bold text-[#C5A880]">
              {((Number(mostOccurringSlice.weight || 0) / totalWeight) * 100).toFixed(1)}%
            </span>
            <span className="text-[10px] uppercase tracking-wider text-zinc-300 block">
              Win Frequency
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Settings & Slices Editor (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* General Text Config */}
          <div className="bg-white p-5 border border-zinc-200 rounded-md shadow-xs space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-800 border-b border-zinc-100 pb-2">
              Widget Copy &amp; Display
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                  Modal Title
                </label>
                <input
                  type="text"
                  value={config.title}
                  onChange={(e) => setConfig({ ...config, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-sm focus:outline-none focus:border-[#0C1427]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                  Floating Pill Button Label
                </label>
                <input
                  type="text"
                  value={config.trigger_label}
                  onChange={(e) => setConfig({ ...config, trigger_label: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-sm focus:outline-none focus:border-[#0C1427]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                Subtitle / Instructions
              </label>
              <input
                type="text"
                value={config.subtitle}
                onChange={(e) => setConfig({ ...config, subtitle: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-sm focus:outline-none focus:border-[#0C1427]"
              />
            </div>
          </div>

          {/* Slices Editor */}
          <div className="bg-white p-5 border border-zinc-200 rounded-md shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-800">
                  Wheel Slices, Coupons &amp; Occurrence Weights
                </h2>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Higher weight = occurs more frequently when customers spin.
                </p>
              </div>
              <button
                type="button"
                onClick={addSlice}
                className="px-3 py-1.5 bg-zinc-900 hover:bg-black text-white text-xs font-semibold rounded-sm flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Slice</span>
              </button>
            </div>

            <div className="space-y-3">
              {config.slices.map((slice, idx) => {
                const prob =
                  totalWeight > 0
                    ? ((Math.max(0, Number(slice.weight || 0)) / totalWeight) * 100).toFixed(1)
                    : '0.0';
                const isTop =
                  mostOccurringSlice &&
                  mostOccurringSlice.id === slice.id &&
                  Number(slice.weight || 0) > 0;

                return (
                  <div
                    key={slice.id || idx}
                    className={`p-4 border rounded-md space-y-3 transition-colors ${
                      isTop
                        ? 'border-[#C5A880] bg-[#FAF8F5]'
                        : 'border-zinc-200 bg-zinc-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: slice.color }}
                        />
                        <span className="text-xs font-bold text-zinc-900">
                          Slice #{idx + 1}
                        </span>
                        <span className="px-2 py-0.5 bg-zinc-200/80 text-zinc-800 font-mono text-[10px] font-bold rounded-full">
                          {prob}% Chance
                        </span>
                        {isTop && (
                          <span className="px-2 py-0.5 bg-[#0C1427] text-[#C5A880] text-[10px] font-bold uppercase tracking-wider rounded-full inline-flex items-center gap-1">
                            <Crown className="w-3 h-3" />
                            Most Occurring
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeSlice(idx)}
                        className="p-1 text-zinc-400 hover:text-rose-600 transition-colors"
                        title="Remove slice"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                          Slice Label (On Wheel)
                        </label>
                        <input
                          type="text"
                          value={slice.label}
                          onChange={(e) => updateSlice(idx, { label: e.target.value })}
                          placeholder="e.g. 10% OFF"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-zinc-300 rounded-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                          Coupon Code
                        </label>
                        <div className="flex gap-1">
                          <input
                            type="text"
                            value={slice.coupon_code}
                            onChange={(e) =>
                              updateSlice(idx, {
                                coupon_code: e.target.value.toUpperCase(),
                                is_win: Boolean(e.target.value.trim()),
                              })
                            }
                            placeholder="e.g. AVIVEKY10"
                            className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-zinc-300 rounded-sm uppercase"
                          />
                        </div>
                        {coupons.length > 0 && (
                          <select
                            value=""
                            onChange={(e) => {
                              if (e.target.value) {
                                updateSlice(idx, {
                                  coupon_code: e.target.value,
                                  is_win: true,
                                });
                              }
                            }}
                            className="mt-1 w-full px-2 py-1 text-[10px] bg-white border border-zinc-200 rounded-sm text-zinc-600"
                          >
                            <option value="">Quick-pick existing coupon...</option>
                            {coupons.map((c) => (
                              <option key={c.id} value={c.code}>
                                {c.code} ({c.discount_percent ? `${c.discount_percent}%` : `₹${c.discount_amount}`})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                          Occurrence Weight ({prob}%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={1000}
                          value={slice.weight}
                          onChange={(e) =>
                            updateSlice(idx, { weight: Math.max(0, Number(e.target.value)) })
                          }
                          className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-zinc-300 rounded-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                      <div className="sm:col-span-6">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                          Winning Message / Description
                        </label>
                        <input
                          type="text"
                          value={slice.description}
                          onChange={(e) => updateSlice(idx, { description: e.target.value })}
                          placeholder="e.g. 10% Instant Savings on your cart"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-zinc-300 rounded-sm"
                        />
                      </div>

                      <div className="sm:col-span-3 flex items-center gap-2 pt-3">
                        <input
                          type="color"
                          value={slice.color}
                          onChange={(e) => updateSlice(idx, { color: e.target.value })}
                          className="w-7 h-7 rounded cursor-pointer border border-zinc-300"
                          title="Slice background color"
                        />
                        <input
                          type="color"
                          value={slice.text_color || '#FFFFFF'}
                          onChange={(e) => updateSlice(idx, { text_color: e.target.value })}
                          className="w-7 h-7 rounded cursor-pointer border border-zinc-300"
                          title="Slice text color"
                        />
                        <span className="text-[10px] text-zinc-500">Colors</span>
                      </div>

                      <div className="sm:col-span-3 pt-3">
                        <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={slice.is_win}
                            onChange={(e) => updateSlice(idx, { is_win: e.target.checked })}
                            className="accent-[#0C1427]"
                          />
                          <span>Is Winning Deal</span>
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Live Interactive Preview (5 cols) */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 bg-white p-6 border border-zinc-200 rounded-md shadow-xs flex flex-col items-center text-center space-y-5">
          <div className="w-full flex items-center justify-between border-b border-zinc-100 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#C5A880]" />
              Live Storefront Preview
            </span>
            <span className="text-[10px] font-mono text-zinc-500">
              {config.slices.length} Slices
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="font-serif text-lg font-semibold text-zinc-900">
              {config.title}
            </h3>
            <p className="text-xs text-zinc-500 max-w-xs">{config.subtitle}</p>
          </div>

          <SpinWheelGraphic
            slices={config.slices}
            rotation={previewRotation}
            isSpinning={previewSpinning}
            size={280}
          />

          <button
            type="button"
            disabled={previewSpinning}
            onClick={handleTestSpin}
            className="w-full py-3 bg-[#0C1427] hover:bg-[#1B2541] text-white text-xs font-bold uppercase tracking-widest rounded-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <RotateCw className={`w-4 h-4 ${previewSpinning ? 'animate-spin' : ''}`} />
            <span>{previewSpinning ? 'Testing Spin...' : 'Test Spin (Uses Live Weights)'}</span>
          </button>

          {previewResult && (
            <div className="w-full p-3 bg-emerald-50 border border-emerald-200 rounded-sm text-xs text-emerald-950 flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Landed on: <strong>{previewResult.label}</strong>{' '}
                {previewResult.coupon_code && (
                  <span className="font-mono font-bold">({previewResult.coupon_code})</span>
                )}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
