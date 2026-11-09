'use client';

import React, { useEffect, useState } from 'react';
import {
  Plus,
  Tag,
  Trash2,
  ShieldCheck,
  X,
  Check,
  Percent,
  IndianRupee,
  Edit2,
  Sparkles,
  ShoppingBag,
  Eye,
  Flame
} from 'lucide-react';
import { Coupon, DiscountType } from '@/lib/types';
import { useToast } from '@/context/toast-context';

export default function AdminCouponsPage() {
  const { success, error } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  // Form State
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<DiscountType>('percent');
  const [discountValue, setDiscountValue] = useState<number>(10);
  const [minOrderValue, setMinOrderValue] = useState<number>(999);
  const [maxDiscount, setMaxDiscount] = useState<number | ''>('');
  const [usageLimit, setUsageLimit] = useState<number | ''>(100);
  const [perUserLimit, setPerUserLimit] = useState<number>(1);
  const [hasExpiry, setHasExpiry] = useState<boolean>(true);
  const [expiresAt, setExpiresAt] = useState<string>('2026-12-31');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/coupons');
      const data = await res.json();
      if (data.success) {
        setCoupons(data.coupons || []);
      }
    } catch (err) {
      console.error('Failed to load coupons', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const openCreateModal = () => {
    setEditingCoupon(null);
    setCode('');
    setDiscountType('percent');
    setDiscountValue(10);
    setMinOrderValue(999);
    setMaxDiscount('');
    setUsageLimit(100);
    setPerUserLimit(1);
    setHasExpiry(true);
    setExpiresAt('2026-12-31');
    setDescription('');
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setCode(coupon.code);
    setDiscountType(coupon.discount_type || (coupon.discount_percent > 0 ? 'percent' : 'fixed'));
    setDiscountValue(coupon.discount_type === 'fixed' ? (coupon.discount_amount || 0) : (coupon.discount_percent || 10));
    setMinOrderValue(Number(coupon.min_order_value || 0));
    setMaxDiscount(coupon.max_discount && Number(coupon.max_discount) > 0 ? Number(coupon.max_discount) : '');
    setUsageLimit(coupon.usage_limit ?? '');
    setPerUserLimit(coupon.per_user_limit || 1);
    if (coupon.expires_at) {
      setHasExpiry(true);
      setExpiresAt(coupon.expires_at.split('T')[0]);
    } else {
      setHasExpiry(false);
      setExpiresAt('2026-12-31');
    }
    setDescription(coupon.description || '');
    setIsActive(coupon.active ?? true);
    setIsModalOpen(true);
  };

  const generateAutoDescription = () => {
    const minValStr = Number(minOrderValue || 0).toLocaleString('en-IN');
    const maxPart = maxDiscount && Number(maxDiscount) > 0
      ? ` • Max claimable: ₹${Number(maxDiscount).toLocaleString('en-IN')}`
      : '';
    if (discountType === 'percent') {
      return `Get ${discountValue}% OFF on minimum cart value of ₹${minValStr}${maxPart}`;
    } else {
      return `Flat ₹${Number(discountValue || 0).toLocaleString('en-IN')} OFF on minimum cart value of ₹${minValStr}`;
    }
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setSubmitting(true);
    try {
      const finalDescription = description.trim() || generateAutoDescription();

      const payload = {
        id: editingCoupon ? editingCoupon.id : undefined,
        code: code.toUpperCase().trim(),
        discount_type: discountType,
        discount_percent: discountType === 'percent' ? Number(discountValue) : 0,
        discount_amount: discountType === 'fixed' ? Number(discountValue) : 0,
        min_order_value: Number(minOrderValue || 0),
        max_discount: maxDiscount && Number(maxDiscount) > 0 ? Number(maxDiscount) : null,
        usage_limit: usageLimit ? Number(usageLimit) : null,
        per_user_limit: Number(perUserLimit || 1),
        expires_at: hasExpiry && expiresAt ? `${expiresAt}T23:59:59Z` : null,
        description: finalDescription,
        active: isActive,
        times_used: editingCoupon ? editingCoupon.times_used : 0,
      };

      const url = editingCoupon
        ? `/api/admin/coupons/${editingCoupon.id}`
        : '/api/admin/coupons';
      const method = editingCoupon ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        success(
          editingCoupon ? 'Coupon Updated' : 'Privilege Voucher Created',
          `Code ${code.toUpperCase()} is active.`
        );
        setIsModalOpen(false);
        fetchCoupons();
      } else {
        error('Saving Failed', data.message);
      }
    } catch {
      error('Error', 'Failed to save coupon to database');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (coupon: Coupon) => {
    try {
      const newStatus = !coupon.active;
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        success('Status Updated', `Coupon ${coupon.code} is now ${newStatus ? 'Active' : 'Paused'}.`);
        fetchCoupons();
      } else {
        error('Update Failed', data.message);
      }
    } catch {
      error('Error', 'Could not update coupon status');
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (!window.confirm(`Decommission coupon '${code}'?`)) return;

    try {
      const res = await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        success('Coupon Removed', `${code} has been retired.`);
        fetchCoupons();
      } else {
        error('Error', data.message);
      }
    } catch {
      error('Error', 'Could not delete coupon');
    }
  };

  // Quick stats
  const totalCoupons = coupons.length;
  const activeCoupons = coupons.filter((c) => c.active).length;
  const percentCoupons = coupons.filter((c) => c.discount_type === 'percent' || (c.discount_percent && c.discount_percent > 0)).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 font-bold">
            Promotions & Cart Privileges
          </span>
          <h1 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight text-black mt-1">
            Privilege Coupons & Vouchers
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Configure minimum cart value requirements, percentage discounts applicable to the cart, maximum claimable limits, and redemption rules.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 bg-black text-white hover:bg-zinc-800 text-xs uppercase tracking-widest font-semibold flex items-center gap-2 transition-all shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" /> Issue New Coupon
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-zinc-200 p-4">
          <div className="flex items-center justify-between text-zinc-500 mb-1">
            <span className="text-[10px] uppercase tracking-wider font-semibold">Active Coupons</span>
            <Tag className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-black">{activeCoupons} <span className="text-xs font-normal text-zinc-500">/ {totalCoupons} total</span></div>
        </div>

        <div className="bg-white border border-zinc-200 p-4">
          <div className="flex items-center justify-between text-zinc-500 mb-1">
            <span className="text-[10px] uppercase tracking-wider font-semibold">Percentage Discounter</span>
            <Percent className="w-4 h-4 text-black" />
          </div>
          <div className="text-2xl font-bold text-black">{percentCoupons}</div>
        </div>

        <div className="bg-white border border-zinc-200 p-4">
          <div className="flex items-center justify-between text-zinc-500 mb-1">
            <span className="text-[10px] uppercase tracking-wider font-semibold">Maximum Claimable Cap</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-sm font-bold text-black mt-1">Enforced on Cart & Checkout</div>
        </div>
      </div>

      {/* Coupons List Table */}
      <div className="bg-white border border-zinc-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 text-zinc-600 uppercase tracking-wider text-[10px] border-b border-zinc-200">
              <tr>
                <th className="py-3.5 px-6 font-bold">Coupon Code</th>
                <th className="py-3.5 px-6 font-bold">Discount Applicable</th>
                <th className="py-3.5 px-6 font-bold">Minimum Cart Value</th>
                <th className="py-3.5 px-6 font-bold">Maximum Claimable</th>
                <th className="py-3.5 px-6 font-bold">Cart Terms & Condition</th>
                <th className="py-3.5 px-6 font-bold">Redemptions</th>
                <th className="py-3.5 px-6 font-bold">Per-User</th>
                <th className="py-3.5 px-6 font-bold">Status</th>
                <th className="py-3.5 px-6 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-zinc-400">
                    Loading privilege codes...
                  </td>
                </tr>
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-zinc-400">
                    <Tag className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="font-medium text-base text-zinc-700">No coupons currently issued</p>
                    <p className="text-xs text-zinc-400 mt-0.5">Click Issue New Coupon to create your first voucher.</p>
                  </td>
                </tr>
              ) : (
                coupons.map((c) => {
                  const isPercent = c.discount_type === 'percent' || (c.discount_percent && c.discount_percent > 0);
                  const isExpired = c.expires_at && new Date(c.expires_at).getTime() < Date.now();
                  const minCartVal = Number(c.min_order_value || 0);
                  const maxCapVal = c.max_discount && Number(c.max_discount) > 0 ? Number(c.max_discount) : null;

                  return (
                    <tr key={c.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="py-4 px-6">
                        <span className="font-mono text-sm font-bold tracking-wider px-2.5 py-1 bg-black text-white">
                          {c.code}
                        </span>
                      </td>

                      {/* Percentage or Fixed Discount Applicable */}
                      <td className="py-4 px-6">
                        {isPercent ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-900 border border-blue-200 text-xs font-bold rounded-xs">
                            <Percent className="w-3 h-3 text-blue-700" />
                            {c.discount_percent}% of Cart Value
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-bold rounded-xs">
                            <IndianRupee className="w-3 h-3 text-emerald-700" />
                            ₹{Number(c.discount_amount || 0).toLocaleString('en-IN')} Flat Off
                          </span>
                        )}
                      </td>

                      {/* Minimum Cart Value Requirement */}
                      <td className="py-4 px-6">
                        <div>
                          <span className="font-bold text-sm text-black">
                            ₹{minCartVal.toLocaleString('en-IN')}
                          </span>
                          <span className="block text-[10px] text-zinc-500 uppercase tracking-wider">
                            Min Cart Required
                          </span>
                        </div>
                      </td>

                      {/* Maximum Claimable */}
                      <td className="py-4 px-6">
                        {maxCapVal ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold rounded-xs">
                            ₹{maxCapVal.toLocaleString('en-IN')} Max
                          </span>
                        ) : (
                          <span className="text-[11px] text-zinc-500 font-medium">No Limit</span>
                        )}
                      </td>

                      {/* Customer Notice / Condition */}
                      <td className="py-4 px-6 max-w-xs">
                        <p className="text-[11px] font-medium text-zinc-700 leading-snug">
                          {c.description || (
                            isPercent
                              ? `Get ${c.discount_percent}% OFF on cart ≥ ₹${minCartVal.toLocaleString('en-IN')}${maxCapVal ? ` (Max claimable: ₹${maxCapVal.toLocaleString('en-IN')})` : ''}`
                              : `Flat ₹${Number(c.discount_amount || 0).toLocaleString('en-IN')} OFF on cart ≥ ₹${minCartVal.toLocaleString('en-IN')}`
                          )}
                        </p>
                      </td>

                      {/* Redemptions */}
                      <td className="py-4 px-6">
                        <div className="space-y-0.5">
                          <span className="font-semibold text-black">{c.times_used || 0}</span>
                          <span className="text-zinc-400"> / {c.usage_limit ? c.usage_limit : '∞'}</span>
                        </div>
                      </td>

                      {/* Per-Patron Limit */}
                      <td className="py-4 px-6">
                        <span className="font-mono text-xs text-zinc-700">
                          {c.per_user_limit || 1} use{c.per_user_limit > 1 ? 's' : ''}
                        </span>
                      </td>

                      {/* Status Toggle */}
                      <td className="py-4 px-6">
                        <button
                          onClick={() => handleToggleActive(c)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-all border ${
                            c.active
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-zinc-100 text-zinc-500 border-zinc-300 hover:bg-zinc-200'
                          }`}
                          title="Click to toggle status"
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${c.active ? 'bg-emerald-600' : 'bg-zinc-400'}`} />
                          {c.active ? 'Active' : 'Paused'}
                        </button>
                        {isExpired && (
                          <span className="block text-[10px] text-rose-600 font-semibold mt-0.5">
                            Expired
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditModal(c)}
                            className="p-1.5 text-zinc-500 hover:text-black hover:bg-zinc-100 transition-colors"
                            title="Edit Coupon"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(c.id, c.code)}
                            className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete Coupon"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Coupon Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white max-w-lg w-full p-6 shadow-2xl border border-zinc-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-black" />
                <h3 className="font-sans text-base font-bold uppercase tracking-wider text-black">
                  {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : 'Issue Privilege Coupon'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-black p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCoupon} className="space-y-4">
              {/* Coupon Code */}
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. JEE, LUXE10, SUMMER25"
                  className="w-full px-3 py-2 text-sm font-mono font-bold uppercase bg-zinc-50 border border-zinc-300 focus:outline-none focus:border-black"
                />
              </div>

              {/* Discount Model Selection */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1">
                    Discount Model
                  </label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 focus:outline-none focus:border-black font-medium"
                  >
                    <option value="percent">Percentage (%) of Cart Value</option>
                    <option value="fixed">Fixed Currency Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1">
                    {discountType === 'percent'
                      ? 'Discount Percentage (%) *'
                      : 'Fixed Discount Amount (₹) *'}
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max={discountType === 'percent' ? 100 : 100000}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 focus:outline-none focus:border-black font-bold"
                  />
                  <span className="block text-[10px] text-zinc-500 mt-0.5">
                    {discountType === 'percent'
                      ? `${discountValue}% will be deducted from cart subtotal`
                      : `₹${discountValue} flat reduction`}
                  </span>
                </div>
              </div>

              {/* Minimum Cart Value & Maximum Claimable Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1">
                    Min Cart Value (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={minOrderValue}
                    onChange={(e) => setMinOrderValue(Number(e.target.value))}
                    placeholder="e.g. 999"
                    className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 focus:outline-none focus:border-black font-semibold"
                  />
                  <span className="block text-[10px] text-zinc-500 mt-0.5">
                    Required cart threshold
                  </span>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1">
                    Maximum Claimable (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(e.target.value ? Number(e.target.value) : '')}
                    placeholder="e.g. 500 (blank = no limit)"
                    className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 focus:outline-none focus:border-black font-semibold"
                  />
                  <span className="block text-[10px] text-zinc-500 mt-0.5">
                    Max discount cap (₹)
                  </span>
                </div>
              </div>

              {/* Live Customer Preview Banner */}
              <div className="p-3 bg-zinc-50 border border-dashed border-zinc-300 space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider text-zinc-600">
                  <Eye className="w-3.5 h-3.5 text-black" />
                  Live Customer Summary
                </div>
                <p className="text-xs font-semibold text-black">
                  {discountType === 'percent'
                    ? `Get ${discountValue}% OFF on minimum cart value of ₹${Number(minOrderValue || 0).toLocaleString('en-IN')}${maxDiscount && Number(maxDiscount) > 0 ? ` • Maximum Claimable: ₹${Number(maxDiscount).toLocaleString('en-IN')}` : ' • Maximum Claimable: No limit'}`
                    : `Flat ₹${Number(discountValue || 0).toLocaleString('en-IN')} OFF on minimum cart value of ₹${Number(minOrderValue || 0).toLocaleString('en-IN')}`}
                </p>
                <p className="text-[11px] text-zinc-500">
                  Customer will see: &quot;Requires a minimum cart value of ₹{Number(minOrderValue || 0).toLocaleString('en-IN')} to get {discountType === 'percent' ? `${discountValue}%` : `₹${discountValue}`} discount{maxDiscount && Number(maxDiscount) > 0 ? ` (Max claimable: ₹${Number(maxDiscount).toLocaleString('en-IN')})` : ''}.&quot;
                </p>
              </div>

              {/* Patron Terms / Description */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700">
                    Patron Terms / Description
                  </label>
                  <button
                    type="button"
                    onClick={() => setDescription(generateAutoDescription())}
                    className="text-[10px] text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" /> Auto-fill condition
                  </button>
                </div>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={generateAutoDescription()}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 focus:outline-none focus:border-black"
                />
              </div>

              {/* Limits Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1">
                    Overall Usage Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value ? Number(e.target.value) : '')}
                    placeholder="e.g. 100 (blank = ∞)"
                    className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 focus:outline-none focus:border-black"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1">
                    Per-User Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={perUserLimit}
                    onChange={(e) => setPerUserLimit(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              {/* Expiration Date */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700">
                    Expiration Date
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-zinc-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!hasExpiry}
                      onChange={(e) => setHasExpiry(!e.target.checked)}
                      className="rounded-xs text-black"
                    />
                    <span>Never expires</span>
                  </label>
                </div>
                {hasExpiry && (
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-300 focus:outline-none focus:border-black"
                  />
                )}
              </div>

              {/* Active Toggle */}
              <div className="pt-2 border-t border-zinc-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-zinc-900">Activate Immediately</p>
                  <p className="text-[10px] text-zinc-500">Enable this coupon for checkout redemptions right now.</p>
                </div>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-black cursor-pointer"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-zinc-300 text-zinc-700 text-xs uppercase tracking-widest font-medium hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-black text-white text-xs uppercase tracking-widest font-semibold hover:bg-zinc-800 transition-all flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />{' '}
                  {submitting
                    ? 'Saving...'
                    : editingCoupon
                    ? 'Update Coupon'
                    : 'Issue Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
