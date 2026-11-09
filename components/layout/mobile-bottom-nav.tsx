'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, Heart, ShoppingBag, User } from 'lucide-react';
import { useCart } from '@/context/cart-context';
import { useWishlist } from '@/context/wishlist-context';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { itemCount, setIsCartOpen } = useCart();
  const { wishlistCount } = useWishlist();

  // Hide on admin backoffice
  if (pathname?.startsWith('/nirvignastudio') || pathname?.startsWith('/admin')) {
    return null;
  }

  const isHome = pathname === '/';
  const isShop = pathname?.startsWith('/collections') || pathname === '/shop';
  const isWishlist = pathname === '/wishlist';
  const isAccount = pathname?.startsWith('/account') || pathname === '/login';

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-200/90 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] px-2 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[48px] gap-1 active:scale-95 transition-all ${
            isHome ? 'text-[#0E0E0E]' : 'text-zinc-400 hover:text-zinc-700'
          }`}
        >
          <Home className={`w-5 h-5 ${isHome ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
          <span className={`text-[9px] uppercase tracking-wider ${isHome ? 'font-bold' : 'font-medium'}`}>
            Home
          </span>
        </Link>

        <Link
          href="/collections/all"
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[48px] gap-1 active:scale-95 transition-all ${
            isShop ? 'text-[#0E0E0E]' : 'text-zinc-400 hover:text-zinc-700'
          }`}
        >
          <Compass className={`w-5 h-5 ${isShop ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
          <span className={`text-[9px] uppercase tracking-wider ${isShop ? 'font-bold' : 'font-medium'}`}>
            Shop
          </span>
        </Link>

        <Link
          href="/wishlist"
          className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-[48px] gap-1 active:scale-95 transition-all ${
            isWishlist ? 'text-[#0E0E0E]' : 'text-zinc-400 hover:text-zinc-700'
          }`}
        >
          <Heart className={`w-5 h-5 ${isWishlist ? 'stroke-[2.2] fill-[#0E0E0E]' : 'stroke-[1.75]'}`} />
          {wishlistCount > 0 && (
            <span className="absolute top-0 right-1 w-4 h-4 rounded-full bg-[#DC2626] text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
              {wishlistCount}
            </span>
          )}
          <span className={`text-[9px] uppercase tracking-wider ${isWishlist ? 'font-bold' : 'font-medium'}`}>
            Wishlist
          </span>
        </Link>

        <button
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center min-h-[44px] min-w-[48px] gap-1 active:scale-95 transition-all text-zinc-400 hover:text-zinc-700"
          aria-label="Open Shopping Bag"
        >
          <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
          {itemCount > 0 && (
            <span className="absolute top-0 right-1 w-4 h-4 rounded-full bg-[#0E0E0E] text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
              {itemCount}
            </span>
          )}
          <span className="text-[9px] font-medium uppercase tracking-wider">Bag</span>
        </button>

        <Link
          href="/account"
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[48px] gap-1 active:scale-95 transition-all ${
            isAccount ? 'text-[#0E0E0E]' : 'text-zinc-400 hover:text-zinc-700'
          }`}
        >
          <User className={`w-5 h-5 ${isAccount ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
          <span className={`text-[9px] uppercase tracking-wider ${isAccount ? 'font-bold' : 'font-medium'}`}>
            Account
          </span>
        </Link>
      </div>
    </nav>
  );
}
