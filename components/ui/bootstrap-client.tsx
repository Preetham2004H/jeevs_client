'use client';

import { useEffect } from 'react';

/**
 * Client-side Bootstrap JavaScript loader.
 * Dynamically loads Bootstrap's bundle (including Popper.js) in the browser
 * so that Bootstrap components like dropdowns, tooltips, modals, collapses,
 * offcanvas, and carousels work seamlessly without SSR issues.
 */
export function BootstrapClient() {
  useEffect(() => {
    // Dynamically import bootstrap JS bundle only on client side
    // @ts-expect-error bootstrap bundle does not have full TS types for direct dynamic import
    import('bootstrap/dist/js/bootstrap.bundle.min.js').catch((err) => {
      console.warn('[Bootstrap] Client JS failed to load:', err);
    });
  }, []);

  return null;
}
