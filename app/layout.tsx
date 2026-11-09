import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import Script from 'next/script';
import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import { BootstrapClient } from '@/components/ui/bootstrap-client';
import { AuthProvider } from '@/context/auth-provider';
import { ClerkProvider } from '@clerk/nextjs';
import { CartProvider } from '@/context/cart-context';
import { WishlistProvider } from '@/context/wishlist-context';
import { ToastProvider } from '@/context/toast-context';
import { StoreShell } from '@/components/layout/store-shell';

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
  themeColor: '#0E0E0E',
};

export const metadata: Metadata = {
  title: 'AVIVEKY | Premium Streetwear & Anime Apparel Atelier',
  description:
    'Exclusive streetwear drops, anime graphic apparel, heavyweight 400 GSM hoodies & oversized combed cotton t-shirts.',
  keywords: 'aviveky, streetwear, anime hoodies, oversized t-shirts, heavyweight fleece, graphic tees',
  openGraph: {
    title: 'AVIVEKY | Premium Streetwear & Anime Apparel Atelier',
    description:
      'Exclusive streetwear drops, anime graphic apparel, heavyweight 400 GSM hoodies & oversized combed cotton t-shirts.',
    url: 'https://aviveky.com',
    siteName: 'AVIVEKY Atelier',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1625910513413-5bc50b925b6a?q=80&w=1200',
        width: 1200,
        height: 630,
        alt: 'AVIVEKY Apparel',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={instrumentSans.variable}>
      <head>
        {/* Bootstrap 5 Icons CDN */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"
        />
        <style>{`
          :root {
            --bs-link-color: inherit !important;
            --bs-link-hover-color: inherit !important;
            --bs-link-decoration: none !important;
            --bs-link-hover-decoration: none !important;
          }
          a, a:hover, a:focus, a:active, .btn, .nav-link, button {
            text-decoration: none !important;
            color: inherit;
          }
          a *, a:hover *, a:focus * {
            text-decoration: none !important;
          }
        `}</style>
      </head>
      <body className={instrumentSans.className}>
        <BootstrapClient />
        {/* Official Bootstrap 5.3 Bundle with Popper for full mobile responsiveness & components */}
        <Script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"
          strategy="afterInteractive"
        />
        <ClerkProvider
          appearance={{
            variables: {
              colorPrimary: '#0C1427',
              colorText: '#18181b',
              colorBackground: '#FAF8F5',
            },
          }}
        >
          <ToastProvider>
            <AuthProvider>
              <CartProvider>
                <WishlistProvider>
                  <StoreShell>{children}</StoreShell>
                </WishlistProvider>
              </CartProvider>
            </AuthProvider>
          </ToastProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
