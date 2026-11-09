'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useUser, useClerk, UserButton } from '@clerk/nextjs';
import {
  Search,
  ShoppingBag,
  User as UserIcon,
  Menu,
  X,
  Heart,
  Phone,
  MessageCircle,
  ArrowRight,
  Sparkles,
  Layers,
} from 'lucide-react';
import { useCart } from '@/context/cart-context';
import { useWishlist } from '@/context/wishlist-context';
import { SearchModal } from './search-modal';
import { CONCIERGE_PHONE_DISPLAY } from '@/lib/whatsapp';

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { user: clerkUser, isSignedIn: isClerkSignedIn } = useUser();
  const clerk = useClerk();
  const { itemCount, setIsCartOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'menu' | 'categories'>('menu');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');

  const isAuthenticated = isClerkSignedIn || !!session?.user;
  const displayName =
    clerkUser?.fullName ||
    clerkUser?.primaryEmailAddress?.emailAddress ||
    session?.user?.name ||
    session?.user?.email;

  // Auto-close mobile drawer on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile offcanvas is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleSignOut = async () => {
    setIsUserMenuOpen(false);
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('shipfold_checkout_draft');
      }
      if (isClerkSignedIn) {
        await clerk.signOut();
      }
      if (session?.user) {
        await signOut({ redirect: false });
      }
    } finally {
      window.location.href = '/';
    }
  };

  const handleMobileSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobileSearchQuery.trim()) return;
    router.push(`/shop?q=${encodeURIComponent(mobileSearchQuery.trim())}`);
    setIsMobileMenuOpen(false);
    setMobileSearchQuery('');
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* 1. Left: Brand Logo & Hamburger */}
            <div className="flex items-center gap-2.5 sm:gap-6">
              {/* Bootstrap-Style Mobile Hamburger Button */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 text-zinc-900 hover:text-black focus:outline-none rounded-md hover:bg-zinc-100 transition-colors"
                aria-label="Open Navigation Menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link href="/" className="flex flex-col">
                <span className="font-sans text-xl sm:text-2xl font-black tracking-[0.18em] sm:tracking-[0.2em] text-[#0E0E0E] uppercase leading-none">
                  AVIVEKY
                </span>
                <span className="text-[7px] sm:text-[8px] uppercase tracking-[0.3em] sm:tracking-[0.35em] text-zinc-400 font-bold mt-0.5 sm:mt-1">
                  Streetwear Atelier
                </span>
              </Link>
            </div>

            {/* 2. Center: Clean Horizontal Navigation Links (Desktop) */}
            <nav className="hidden lg:flex items-center space-x-6 xl:space-x-7">
              <Link
                href="/collections/all"
                className={`text-xs uppercase tracking-[0.18em] font-semibold transition-colors ${
                  pathname === '/collections/all' || pathname === '/shop'
                    ? 'text-[#0E0E0E] font-bold border-b border-[#0E0E0E] pb-1'
                    : 'text-zinc-600 hover:text-black luxury-link'
                }`}
              >
                All Drops
              </Link>

              <Link
                href="/collections/t-shirts"
                className={`text-xs uppercase tracking-[0.18em] font-semibold transition-colors ${
                  pathname === '/collections/t-shirts'
                    ? 'text-[#0E0E0E] font-bold border-b border-[#0E0E0E] pb-1'
                    : 'text-zinc-600 hover:text-black luxury-link'
                }`}
              >
                T-Shirts
              </Link>

              <Link
                href="/collections/oversized-t-shirts"
                className={`text-xs uppercase tracking-[0.18em] font-semibold transition-colors ${
                  pathname === '/collections/oversized-t-shirts'
                    ? 'text-[#0E0E0E] font-bold border-b border-[#0E0E0E] pb-1'
                    : 'text-zinc-600 hover:text-black luxury-link'
                }`}
              >
                Oversized
              </Link>

              <Link
                href="/collections/plain-t-shirts"
                className={`text-xs uppercase tracking-[0.18em] font-semibold transition-colors ${
                  pathname === '/collections/plain-t-shirts'
                    ? 'text-[#0E0E0E] font-bold border-b border-[#0E0E0E] pb-1'
                    : 'text-zinc-600 hover:text-black luxury-link'
                }`}
              >
                Plain Tees
              </Link>

              <Link
                href="/collections/plain-oversized-t-shirts"
                className={`text-xs uppercase tracking-[0.18em] font-semibold transition-colors ${
                  pathname === '/collections/plain-oversized-t-shirts'
                    ? 'text-[#0E0E0E] font-bold border-b border-[#0E0E0E] pb-1'
                    : 'text-zinc-600 hover:text-black luxury-link'
                }`}
              >
                Plain Oversized
              </Link>

              <Link
                href="/custom"
                className="text-xs uppercase tracking-[0.18em] font-bold text-[#0E0E0E] hover:text-[#DC2626] transition-colors flex items-center gap-1.5"
              >
                <span>Custom Orders</span>
                <span className="text-[9px] px-1 py-0.2 bg-[#0E0E0E] text-white rounded-xs">
                  BULK
                </span>
              </Link>
            </nav>

            {/* 3. Right: Utility Icons & Bag Action */}
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Search Toggle */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 text-zinc-700 hover:text-black transition-colors"
                aria-label="Search Catalog"
                title="Search"
              >
                <Search className="w-4 h-4 stroke-[1.75]" />
              </button>

              {/* Wishlist Link with Live Counter */}
              <Link
                href="/wishlist"
                className="relative p-2 text-zinc-700 hover:text-black transition-colors"
                aria-label="Wishlist"
                title="Wishlist"
              >
                <Heart className="w-4 h-4 stroke-[1.75]" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-[#DC2626] text-white text-[9px] font-bold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* User Account / Profile Dropdown */}
              <div className="relative">
                {isClerkSignedIn ? (
                  <div className="flex items-center gap-2 pl-1">
                    <UserButton
                      afterSignOutUrl="/"
                      appearance={{
                        elements: {
                          avatarBox: "w-7 h-7 ring-1 ring-zinc-300",
                        },
                      }}
                    />
                    <Link
                      href="/account"
                      className="hidden md:inline text-[11px] uppercase tracking-wider text-zinc-600 hover:text-black font-medium"
                    >
                      Account
                    </Link>
                  </div>
                ) : (
                  <div className="relative">
                    <button
                      onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                      className="p-2 text-zinc-700 hover:text-black transition-colors"
                      aria-label="User Account"
                      title="Account"
                    >
                      <UserIcon className="w-4 h-4 stroke-[1.75]" />
                    </button>

                    {isUserMenuOpen && (
                      <div
                        className="absolute right-0 mt-3 w-56 bg-white shadow-xl border border-zinc-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                        onMouseLeave={() => setIsUserMenuOpen(false)}
                      >
                        {isAuthenticated ? (
                          <div className="px-4 py-2 border-b border-zinc-100 mb-1">
                            <p className="text-[10px] uppercase tracking-wider text-zinc-400">Signed In As</p>
                            <p className="text-xs font-semibold text-zinc-900 truncate mt-0.5">
                              {displayName}
                            </p>
                          </div>
                        ) : (
                          <div className="px-4 py-2 border-b border-zinc-100 mb-1 space-y-1">
                            <Link
                              href="/login"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="block w-full py-1.5 text-center text-xs uppercase tracking-wider bg-[#0E0E0E] text-white font-medium hover:bg-zinc-800 transition-colors"
                            >
                              Sign In
                            </Link>
                          </div>
                        )}

                        <Link
                          href="/account"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="block px-4 py-2 text-xs text-zinc-700 hover:bg-zinc-50 hover:text-black"
                        >
                          My Orders &amp; Tracking
                        </Link>
                        <Link
                          href="/account?tab=addresses"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="block px-4 py-2 text-xs text-zinc-700 hover:bg-zinc-50 hover:text-black"
                        >
                          Saved Addresses
                        </Link>

                        {isAuthenticated && (
                          <div className="pt-1 border-t border-zinc-100 mt-1">
                            <button
                              onClick={handleSignOut}
                              className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50"
                            >
                              Sign Out
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Shopping Bag Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-[#0E0E0E] text-white hover:bg-zinc-800 transition-colors shadow-sm shrink-0 rounded-xs"
                aria-label="Shopping Bag"
              >
                <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
                <span className="hidden sm:inline text-[11px] uppercase tracking-wider font-semibold">
                  Bag
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold">
                  ({itemCount})
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* =========================================================================
          BOOTSTRAP 5 HIGH-END MOBILE OFFCANVAS DRAWER (Sliding from Left)
          ========================================================================= */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop with click-outside to close */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Offcanvas Panel (Shopify Glozin Left Slide-in Drawer) */}
          <div className="fixed inset-y-0 left-0 w-[86vw] max-w-sm bg-white shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-left duration-300">
            <div>
              {/* Offcanvas Red Header Bar with Menu & Categories Tabs (Shopify Glozin exact) */}
              <div className="bg-[#d0473e] text-white px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <button
                    type="button"
                    onClick={() => setMobileTab('menu')}
                    className={`text-[13px] uppercase font-semibold tracking-wider pb-1 transition-all ${
                      mobileTab === 'menu'
                        ? 'border-b-2 border-white text-white font-bold'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    Menu
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileTab('categories')}
                    className={`text-[13px] uppercase font-semibold tracking-wider pb-1 transition-all ${
                      mobileTab === 'categories'
                        ? 'border-b-2 border-white text-white font-bold'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    Categories
                  </button>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 text-white/80 hover:text-white rounded-full hover:bg-black/10 transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Search inside Mobile Drawer */}
              <div className="p-4 border-b border-[#ebebeb]">
                <form onSubmit={handleMobileSearch} className="relative">
                  <input
                    type="text"
                    value={mobileSearchQuery}
                    onChange={(e) => setMobileSearchQuery(e.target.value)}
                    placeholder="Search drops, oversized tees..."
                    className="w-full py-2 pl-9 pr-3 text-xs bg-[#f5f5f5] border border-[#ebebeb] rounded-full text-[#111111] placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#111111]"
                  />
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </form>
              </div>

              {mobileTab === 'menu' ? (
                /* Tab 1: Menu Navigation */
                <nav className="p-4 space-y-1">
                  <Link
                    href="/collections/all"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-[8px] text-[13px] uppercase tracking-wider font-semibold transition-colors ${
                      pathname === '/collections/all' || pathname === '/shop'
                        ? 'bg-[#111111] text-white'
                        : 'text-[#111111] hover:bg-[#f5f5f5]'
                    }`}
                  >
                    <span>All Streetwear Drops</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>

                  <Link
                    href="/collections/t-shirts"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-[8px] text-[13px] uppercase tracking-wider font-semibold transition-colors ${
                      pathname === '/collections/t-shirts'
                        ? 'bg-[#111111] text-white'
                        : 'text-[#111111] hover:bg-[#f5f5f5]'
                    }`}
                  >
                    <span>T-Shirts</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-[#d0473e] font-bold uppercase">
                      Hot
                    </span>
                  </Link>

                  <Link
                    href="/collections/oversized-t-shirts"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-[8px] text-[13px] uppercase tracking-wider font-semibold transition-colors ${
                      pathname === '/collections/oversized-t-shirts'
                        ? 'bg-[#111111] text-white'
                        : 'text-[#111111] hover:bg-[#f5f5f5]'
                    }`}
                  >
                    <span>Oversized T-Shirts</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-200 text-zinc-800 font-mono">
                      240 GSM
                    </span>
                  </Link>

                  <Link
                    href="/collections/plain-t-shirts"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-[8px] text-[13px] uppercase tracking-wider font-semibold transition-colors ${
                      pathname === '/collections/plain-t-shirts'
                        ? 'bg-[#111111] text-white'
                        : 'text-[#111111] hover:bg-[#f5f5f5]'
                    }`}
                  >
                    <span>Plain T-Shirts</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold uppercase">
                      Supima®
                    </span>
                  </Link>

                  <Link
                    href="/collections/plain-oversized-t-shirts"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-[8px] text-[13px] uppercase tracking-wider font-semibold transition-colors ${
                      pathname === '/collections/plain-oversized-t-shirts'
                        ? 'bg-[#111111] text-white'
                        : 'text-[#111111] hover:bg-[#f5f5f5]'
                    }`}
                  >
                    <span>Plain Oversized T-Shirts</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold uppercase">
                      Boxy Cut
                    </span>
                  </Link>

                  <div className="pt-2">
                    <Link
                      href="/custom"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 rounded-[8px] text-[13px] uppercase tracking-wider font-bold text-[#d0473e] bg-red-50 hover:bg-red-100 transition-colors"
                    >
                      <span>Custom &amp; Bulk Orders</span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-[#d0473e] text-white rounded-xs">
                        BULK
                      </span>
                    </Link>
                  </div>

                  <div className="pt-3 border-t border-[#ebebeb] mt-2 space-y-1">
                    <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-zinc-400 px-3 py-1">
                      Client Privileges
                    </div>

                    <Link
                      href="/account"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between px-3 py-2 rounded-[8px] text-xs text-[#111111] hover:bg-[#f5f5f5]"
                    >
                      <span>Track Orders &amp; Profile</span>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                    </Link>

                    <Link
                      href="/wishlist"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between px-3 py-2 rounded-[8px] text-xs text-[#111111] hover:bg-[#f5f5f5]"
                    >
                      <span>My Wishlist ({wishlistCount})</span>
                      <Heart className="w-3.5 h-3.5 text-zinc-400" />
                    </Link>
                  </div>
                </nav>
              ) : (
                /* Tab 2: Categories (Shopify Category Swiper / List style) */
                <nav className="p-4 space-y-2">
                  {[
                    { name: 'All Drops', slug: 'all', count: '100% Cotton' },
                    { name: 'T-Shirts', slug: 't-shirts', count: 'Graphic Tees' },
                    { name: 'Oversized T-Shirts', slug: 'oversized-t-shirts', count: '240 GSM Heavy' },
                    { name: 'Plain T-Shirts', slug: 'plain-t-shirts', count: 'Supima Cotton' },
                    { name: 'Plain Oversized', slug: 'plain-oversized-t-shirts', count: 'Boxy Drop Shoulder' },
                  ].map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/collections/${cat.slug}`}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between p-3 rounded-[8px] border border-[#ebebeb] hover:border-[#111111] bg-white transition-all group"
                    >
                      <div className="flex flex-col">
                        <span className="text-[13px] font-semibold uppercase tracking-wider text-[#111111] group-hover:text-[#d0473e] transition-colors">
                          {cat.name}
                        </span>
                        <span className="text-[11px] text-zinc-400">
                          {cat.count}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 group-hover:text-[#111111] transition-all" />
                    </Link>
                  ))}
                </nav>
              )}
            </div>

            {/* Offcanvas Footer: Concierge & Phone */}
            <div className="p-4 border-t border-zinc-200 bg-[#FAF8F5] space-y-2">
              <a
                href={`tel:${CONCIERGE_PHONE_DISPLAY.replace(/\s+/g, '')}`}
                className="w-full py-2.5 px-3 rounded-lg border border-zinc-300 text-zinc-900 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-white transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-zinc-700" />
                <span>Call Atelier ({CONCIERGE_PHONE_DISPLAY})</span>
              </a>

              <a
                href="https://wa.me/918310274918?text=Hello%20AVIVEKY%2C%20I%20would%20like%20to%20inquire%20about%20orders."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-emerald-700 shadow-sm transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Order via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
