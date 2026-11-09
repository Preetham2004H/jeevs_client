'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, Mail, MessageCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-white text-[#444444] border-t border-[#ebebeb] text-[14px] leading-relaxed font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12 pb-12 border-b border-[#ebebeb]">
          {/* Column 1: Help Customers (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-[16px] font-semibold text-[#111111] tracking-tight">
              Help Customers
            </h3>

            <div className="space-y-2 pt-1 text-[14px]">
              <div>
                <a
                  href="tel:+918310274918"
                  className="text-[#111111] font-medium hover:text-[#d0473e] transition-colors inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 text-[#111111]" />
                  <span>+91 8310274918</span>
                </a>
              </div>
              <div>
                <a
                  href="mailto:snfabricsenquiry@gmail.com"
                  className="text-[#111111] font-medium hover:text-[#d0473e] transition-colors inline-flex items-center gap-2"
                >
                  <Mail className="w-4 h-4 text-[#111111]" />
                  <span>snfabricsenquiry@gmail.com</span>
                </a>
              </div>
            </div>

            {/* Social Icons with circular borders like Shopify */}
            <div className="flex items-center gap-2.5 pt-3">
              <a
                href="https://wa.me/918310274918?text=Hello%20AVIVEKY"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-10 h-10 rounded-full border border-[#ebebeb] flex items-center justify-center text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-white transition-all shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full border border-[#ebebeb] flex items-center justify-center text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-white transition-all shadow-xs"
              >
                <svg className="w-4 h-4 fill-currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-full border border-[#ebebeb] flex items-center justify-center text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-white transition-all shadow-xs"
              >
                <svg className="w-4 h-4 fill-currentColor" viewBox="0 0 24 24">
                  <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Collections (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[16px] font-semibold text-[#111111] tracking-tight">
              Collections
            </h3>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <Link href="/collections/all" className="hover:text-[#d0473e] transition-colors">
                  All Streetwear Drops
                </Link>
              </li>
              <li>
                <Link href="/collections/t-shirts" className="hover:text-[#d0473e] transition-colors">
                  T-Shirts
                </Link>
              </li>
              <li>
                <Link href="/collections/oversized-t-shirts" className="hover:text-[#d0473e] transition-colors">
                  Oversized T-Shirts
                </Link>
              </li>
              <li>
                <Link href="/collections/plain-t-shirts" className="hover:text-[#d0473e] transition-colors">
                  Plain T-Shirts
                </Link>
              </li>
              <li>
                <Link href="/collections/plain-oversized-t-shirts" className="hover:text-[#d0473e] transition-colors">
                  Plain Oversized T-Shirts
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Policy (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[16px] font-semibold text-[#111111] tracking-tight">
              Policy
            </h3>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <Link href="/privacy-policy" className="hover:text-[#d0473e] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-[#d0473e] transition-colors">
                  Delivery &amp; Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#d0473e] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/copyright" className="hover:text-[#d0473e] transition-colors">
                  Copyright
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#d0473e] transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom: Copyright & Payment Badges */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-zinc-500 text-center sm:text-left">
          <div>
            <span>© {new Date().getFullYear()} AVIVEKY. All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#444444]">
            <span className="px-2.5 py-1 bg-[#f5f5f5] border border-[#ebebeb] rounded-sm font-medium">UPI / GPay / Paytm</span>
            <span className="px-2.5 py-1 bg-[#f5f5f5] border border-[#ebebeb] rounded-sm font-medium">Credit &amp; Debit Cards</span>
            <span className="px-2.5 py-1 bg-[#f5f5f5] border border-[#ebebeb] rounded-sm font-medium">Netbanking</span>
            <span className="px-2.5 py-1 bg-[#f5f5f5] border border-[#ebebeb] rounded-sm font-medium">100% Secure SSL</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
