'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Tag, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useUser } from '@clerk/nextjs';
import { useCart } from '@/context/cart-context';
import { useToast } from '@/context/toast-context';

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    appliedCoupon,
    freeShippingThreshold,
    amountNeededForFreeShipping,
    shippingSettings,
    isFreeShippingAlways,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const router = useRouter();
  const { status } = useSession();
  const { isSignedIn: isClerkSignedIn } = useUser();
  const { success, error } = useToast();
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Lock body scroll when cart drawer is open on mobile
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  const isAuthenticated = isClerkSignedIn || status === 'authenticated';

  const handleCheckout = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsCartOpen(false);
    if (!isAuthenticated) {
      router.push('/login?callbackUrl=/checkout');
    } else {
      router.push('/checkout');
    }
  };

  if (!isCartOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setCouponLoading(true);
    setCouponError(null);
    const res = await applyCoupon(couponCode.trim());
    setCouponLoading(false);

    if (res.success) {
      success('Privilege Applied', res.message);
      setCouponCode('');
      setCouponError(null);
    } else {
      const errMsg = res.message || 'This is a wrong coupon';
      setCouponError(errMsg);
      error('Wrong Coupon', errMsg);
    }
  };

  const progressPercent = isFreeShippingAlways
    ? 100
    : Math.min(
        100,
        Math.round(((subtotal - discountAmount) / (freeShippingThreshold || 1)) * 100)
      );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0C1427]/60 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10 w-full sm:w-auto">
        <div className="w-full sm:w-screen sm:max-w-md bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-5 border-b border-[#ebebeb] flex items-center justify-between bg-white">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#111111]" />
              <h2 className="font-sans text-base font-semibold text-[#111111] tracking-tight uppercase">
                Shopping Bag ({itemCount})
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 text-zinc-400 hover:text-black transition-colors rounded-full"
              aria-label="Close Shopping Bag"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="p-4 bg-[#f5f5f5] border-b border-[#ebebeb]">
            {isFreeShippingAlways ? (
              <p className="text-xs font-medium text-emerald-800 flex items-center gap-1.5 tracking-wide">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Free Express Shipping on all orders!
              </p>
            ) : amountNeededForFreeShipping > 0 ? (
              <p className="text-xs text-[#444444] tracking-wide font-sans">
                Add <span className="font-semibold text-[#111111]">Rs. {amountNeededForFreeShipping.toLocaleString('en-IN')}.00</span> more to qualify for <span className="font-semibold text-[#d0473e]">Free Shipping</span>
              </p>
            ) : (
              <p className="text-xs font-medium text-emerald-800 flex items-center gap-1.5 tracking-wide">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> You have unlocked Free Express Shipping!
              </p>
            )}
            <div className="w-full bg-[#ebebeb] h-1.5 mt-2 rounded-full overflow-hidden">
              <div
                className="bg-[#d0473e] h-full transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-zinc-100">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4">
                <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-400 mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-lg font-medium text-zinc-900">Your bag is empty</h3>
                <p className="text-xs text-zinc-500 mt-1 max-w-xs">
                  Experience the peerless touch of Supima and Egyptian Giza cotton.
                </p>
                <Link
                  href="/shop"
                  onClick={() => setIsCartOpen(false)}
                  className="mt-6 px-6 py-2.5 bg-[#0C1427] text-white text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#1B2541] transition-all"
                >
                  Explore The Collection
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="py-4 flex gap-4">
                  <div className="relative w-20 h-24 bg-zinc-100 shrink-0 overflow-hidden border border-zinc-200/60">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="font-serif text-sm font-medium text-zinc-900 hover:text-black transition-colors line-clamp-1"
                        >
                          {item.title}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.variantId)}
                          className="text-zinc-400 hover:text-rose-600 transition-colors p-0.5"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-500">
                        <span>Color: {item.colorName}</span>
                        <span>•</span>
                        <span className="font-medium text-zinc-700">Size: {item.size}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-zinc-300">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="px-2 py-0.5 text-zinc-600 hover:bg-zinc-100 transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-medium text-zinc-900 min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="px-2 py-0.5 text-zinc-600 hover:bg-zinc-100 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-semibold text-zinc-900">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer with Coupon & Checkout */}
          {items.length > 0 && (
            <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] border-t border-zinc-200 bg-[#FAF8F5] space-y-4">
              {/* Coupon input */}
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 text-xs">
                  <div className="flex items-center gap-2 text-emerald-900 font-medium">
                    <Tag className="w-3.5 h-3.5 text-emerald-600" />
                    <div>
                      <span>Coupon <strong>{appliedCoupon.code}</strong> applied (-₹{(discountAmount || 0).toLocaleString('en-IN')})</span>
                      <p className="text-[10px] text-emerald-700">
                        {appliedCoupon.discount_type === 'percent'
                          ? `${appliedCoupon.discount_percent || 0}% off on cart (Min order: ₹${Number(appliedCoupon.min_order_value || 0).toLocaleString('en-IN')}${appliedCoupon.max_discount && Number(appliedCoupon.max_discount) > 0 ? ` • Max claimable: ₹${Number(appliedCoupon.max_discount).toLocaleString('en-IN')}` : ' • Max claimable: No limit'})`
                          : `₹${Number(appliedCoupon.discount_amount || 0).toLocaleString('en-IN')} flat off (Min order: ₹${Number(appliedCoupon.min_order_value || 0).toLocaleString('en-IN')})`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs text-rose-700 hover:text-rose-900 transition-colors uppercase font-medium"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className={`w-3.5 h-3.5 absolute left-3 top-3 transition-colors ${couponError ? 'text-rose-500' : 'text-zinc-400'}`} />
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value.toUpperCase());
                          if (couponError) setCouponError(null);
                        }}
                        placeholder="Enter Coupon (e.g. SHIP10)"
                        className={`w-full pl-8 pr-3 py-2 text-xs uppercase tracking-wider bg-white border transition-colors focus:outline-none ${
                          couponError
                            ? 'border-rose-500 focus:border-rose-600 bg-rose-50/20 text-rose-900'
                            : 'border-zinc-300 focus:border-[#0C1427]'
                        }`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={couponLoading || !couponCode.trim()}
                      className="px-4 py-2 bg-zinc-900 text-white text-xs uppercase tracking-widest font-medium hover:bg-black transition-colors disabled:opacity-50"
                    >
                      {couponLoading ? '...' : 'Apply'}
                    </button>
                  </div>
                  {couponError && (
                    <div className="flex items-center gap-1.5 text-xs text-rose-600 font-medium px-1 pt-0.5 animate-in fade-in">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{couponError}</span>
                    </div>
                  )}
                </form>
              )}

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-zinc-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-zinc-900 font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Privilege Discount</span>
                    <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span>Express Delivery</span>
                  <span className="text-emerald-700 font-semibold uppercase text-xs tracking-wider">
                    FREE DELIVERY
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-zinc-300 text-sm font-semibold text-zinc-900">
                  <span>Estimated Total</span>
                  <span className="font-serif text-base">₹{total.toLocaleString('en-IN')}</span>
                </div>
                <p className="text-[10px] text-zinc-400 text-right">Inclusive of all duties and GST</p>
              </div>

              {/* CTA */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="py-3 px-4 text-center border border-[#111111] text-[#111111] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-zinc-100 transition-colors rounded-[8px]"
                >
                  View Bag
                </Link>
                <button
                  onClick={handleCheckout}
                  className="py-3 px-4 text-center bg-[#111111] text-white hover:bg-[#d0473e] text-xs uppercase tracking-[0.15em] font-semibold transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer rounded-[8px]"
                >
                  Checkout <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
