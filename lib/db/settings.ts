/**
 * ==============================================================================
 * CLOUDFLARE D1 DATA ACCESS LAYER — STORE & SHIPPING SETTINGS
 * ==============================================================================
 */

import { db } from './client';
import { DealOfTheWeekConfig, PostOrderCouponConfig, SpinWheelConfig } from '@/lib/types';

export interface ShippingSettings {
  freeShippingEnabled: boolean;
  freeShippingThreshold: number; // In INR (e.g. 0 for always free, or 999)
  standardShippingFee: number;   // In INR (e.g. 150)
  shippingNotice: string;        // Announcement text shown across site
  freeShippingAllOrders?: boolean;
}

export const DEFAULT_SHIPPING_SETTINGS: ShippingSettings = {
  freeShippingEnabled: true,
  freeShippingThreshold: 0,
  standardShippingFee: 0,
  shippingNotice: 'Free Delivery on all orders nationwide.',
  freeShippingAllOrders: true,
};

let memorySettingsCache: ShippingSettings | null = null;
let lastCacheTime = 0;
const CACHE_TTL_MS = 15000;

async function ensureSettingsTable(): Promise<void> {
  try {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS store_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `).run();
  } catch (err) {
    console.warn('[D1 Store Settings Table Warning]:', err);
  }
}

export async function getShippingSettings(): Promise<ShippingSettings> {
  const now = Date.now();
  if (memorySettingsCache && now - lastCacheTime < CACHE_TTL_MS) {
    return memorySettingsCache;
  }

  try {
    await ensureSettingsTable();
    const row = await db.prepare('SELECT value FROM store_settings WHERE key = ?')
      .bind('shipping')
      .first<{ value: string }>();

    if (row && row.value) {
      const parsed = JSON.parse(row.value) as Partial<ShippingSettings>;
      const settings: ShippingSettings = {
        freeShippingEnabled: parsed.freeShippingEnabled ?? DEFAULT_SHIPPING_SETTINGS.freeShippingEnabled,
        freeShippingThreshold: Number(parsed.freeShippingThreshold ?? DEFAULT_SHIPPING_SETTINGS.freeShippingThreshold),
        standardShippingFee: Number(parsed.standardShippingFee ?? DEFAULT_SHIPPING_SETTINGS.standardShippingFee),
        shippingNotice: parsed.shippingNotice || DEFAULT_SHIPPING_SETTINGS.shippingNotice,
        freeShippingAllOrders: parsed.freeShippingAllOrders ?? (parsed.freeShippingEnabled && (parsed.freeShippingThreshold ?? 999) <= 0),
      };
      memorySettingsCache = settings;
      lastCacheTime = now;
      return settings;
    }
  } catch (err) {
    console.warn('[D1 Get Shipping Settings Warning]:', err);
  }

  return DEFAULT_SHIPPING_SETTINGS;
}

export async function updateShippingSettings(newSettings: Partial<ShippingSettings>): Promise<ShippingSettings> {
  const current = await getShippingSettings();
  const updated: ShippingSettings = {
    ...current,
    ...newSettings,
    freeShippingEnabled: newSettings.freeShippingEnabled ?? current.freeShippingEnabled,
    freeShippingThreshold: Number(newSettings.freeShippingThreshold ?? current.freeShippingThreshold),
    standardShippingFee: Number(newSettings.standardShippingFee ?? current.standardShippingFee),
    shippingNotice: newSettings.shippingNotice ?? current.shippingNotice,
    freeShippingAllOrders: newSettings.freeShippingAllOrders ?? (
      (newSettings.freeShippingEnabled ?? current.freeShippingEnabled) &&
      Number(newSettings.freeShippingThreshold ?? current.freeShippingThreshold) <= 0
    ),
  };

  try {
    await ensureSettingsTable();
    const jsonValue = JSON.stringify(updated);

    await db.prepare(`
      INSERT INTO store_settings (key, value, updated_at)
      VALUES ('shipping', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_at = CURRENT_TIMESTAMP
    `).bind(jsonValue).run();

    memorySettingsCache = updated;
    lastCacheTime = Date.now();
    return updated;
  } catch (err) {
    console.error('[D1 Update Shipping Settings Error]:', err);
    memorySettingsCache = updated;
    return updated;
  }
}

export function calculateShippingFee(netSubtotal: number, settings: ShippingSettings): number {
  if (netSubtotal <= 0) return 0;

  if (settings.freeShippingEnabled) {
    if (settings.freeShippingAllOrders || settings.freeShippingThreshold <= 0) {
      return 0;
    }
    if (netSubtotal >= settings.freeShippingThreshold) {
      return 0;
    }
  }

  return Math.max(0, settings.standardShippingFee);
}

export const DEFAULT_DEAL_OF_THE_WEEK: DealOfTheWeekConfig = {
  eyebrow: 'DEAL OF THE WEEK',
  title: 'HOT SALE OFFER 50%OFF',
  subtitle: 'Explore our considered collection for the new season.',
  status_text: 'Time expired',
  button_text: 'Get at Only RS. 1,299.00',
  product_link: '/collections/all',
  desktop_image: 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/Untitled_design_-_2024-12-13T160001.490.png?v=1737620630&width=1920',
  mobile_image: 'https://stitchclothes-shop.myshopify.com/cdn/shop/files/HOODIS_1.png?v=1737620630&width=720',
  is_active: true,
};

export async function getDealOfTheWeek(): Promise<DealOfTheWeekConfig> {
  try {
    await ensureSettingsTable();
    const row = await db.prepare('SELECT value FROM store_settings WHERE key = ?')
      .bind('deal_of_the_week')
      .first<{ value: string }>();

    if (row && row.value) {
      return { ...DEFAULT_DEAL_OF_THE_WEEK, ...JSON.parse(row.value) };
    }
  } catch (err) {
    console.warn('[D1 Get Deal Of The Week Warning]:', err);
  }
  return DEFAULT_DEAL_OF_THE_WEEK;
}

export async function updateDealOfTheWeek(newConfig: Partial<DealOfTheWeekConfig>): Promise<DealOfTheWeekConfig> {
  const current = await getDealOfTheWeek();
  const updated: DealOfTheWeekConfig = {
    ...current,
    ...newConfig,
  };

  try {
    await ensureSettingsTable();
    const jsonValue = JSON.stringify(updated);
    await db.prepare(`
      INSERT INTO store_settings (key, value, updated_at)
      VALUES ('deal_of_the_week', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_at = CURRENT_TIMESTAMP
    `).bind(jsonValue).run();
  } catch (err) {
    console.warn('[D1 Update Deal Of The Week Warning]:', err);
  }
  return updated;
}

export const DEFAULT_POST_ORDER_COUPON: PostOrderCouponConfig = {
  is_active: true,
  coupon_code: 'AVIVEKY10',
  badge_text: 'EXCLUSIVE PATRON PRIVILEGE',
  title: 'Thank You For Your Patronage!',
  subtitle: 'Enjoy an exclusive savings voucher reserved for your next order.',
  discount_highlight: '10% OFF ON NEXT ORDER',
  min_order_text: 'Valid on orders above ₹999',
  expiry_text: 'Valid for 30 days from issue',
  button_text: 'Explore The Collection',
  button_link: '/shop',
};

export async function getPostOrderCouponConfig(): Promise<PostOrderCouponConfig> {
  try {
    await ensureSettingsTable();
    const row = await db.prepare('SELECT value FROM store_settings WHERE key = ?')
      .bind('post_order_coupon')
      .first<{ value: string }>();

    if (row && row.value) {
      return { ...DEFAULT_POST_ORDER_COUPON, ...JSON.parse(row.value) };
    }
  } catch (err) {
    console.warn('[D1 Get Post Order Coupon Warning]:', err);
  }
  return DEFAULT_POST_ORDER_COUPON;
}

export async function updatePostOrderCouponConfig(newConfig: Partial<PostOrderCouponConfig>): Promise<PostOrderCouponConfig> {
  const current = await getPostOrderCouponConfig();
  const updated: PostOrderCouponConfig = {
    ...current,
    ...newConfig,
  };

  try {
    await ensureSettingsTable();
    const jsonValue = JSON.stringify(updated);
    await db.prepare(`
      INSERT INTO store_settings (key, value, updated_at)
      VALUES ('post_order_coupon', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_at = CURRENT_TIMESTAMP
    `).bind(jsonValue).run();
  } catch (err) {
    console.warn('[D1 Update Post Order Coupon Warning]:', err);
  }
  return updated;
}

export const DEFAULT_SPIN_WHEEL_CONFIG: SpinWheelConfig = {
  is_active: true,
  title: 'SPIN & UNLOCK PRIVILEGE',
  subtitle: 'Try your luck on the AVIVEKY Atelier Wheel for an instant exclusive discount on your order.',
  trigger_label: 'Spin & Win',
  slices: [
    {
      id: 'slice-1',
      label: '10% OFF',
      coupon_code: 'AVIVEKY10',
      description: '10% Instant Savings on your cart',
      weight: 45,
      color: '#0C1427',
      text_color: '#FFFFFF',
      is_win: true,
    },
    {
      id: 'slice-2',
      label: '15% OFF',
      coupon_code: 'AVIVEKY15',
      description: '15% Privilege Discount on orders ₹1499+',
      weight: 20,
      color: '#C5A880',
      text_color: '#0C1427',
      is_win: true,
    },
    {
      id: 'slice-3',
      label: '₹200 OFF',
      coupon_code: 'SPIN200',
      description: 'Flat ₹200 off your curated order',
      weight: 15,
      color: '#18181B',
      text_color: '#FFFFFF',
      is_win: true,
    },
    {
      id: 'slice-4',
      label: 'TRY AGAIN',
      coupon_code: '',
      description: 'Better luck next time! Enjoy complimentary styling.',
      weight: 10,
      color: '#F4F4F5',
      text_color: '#18181B',
      is_win: false,
    },
    {
      id: 'slice-5',
      label: '20% VIP',
      coupon_code: 'VIP20',
      description: 'Rare 20% Atelier VIP Privilege!',
      weight: 5,
      color: '#7C2D12',
      text_color: '#FFFFFF',
      is_win: true,
    },
    {
      id: 'slice-6',
      label: '5% OFF',
      coupon_code: 'WELCOME5',
      description: '5% Welcome Privilege on any drop',
      weight: 5,
      color: '#E5DDD0',
      text_color: '#0C1427',
      is_win: true,
    },
  ],
};

export async function getSpinWheelConfig(): Promise<SpinWheelConfig> {
  try {
    await ensureSettingsTable();
    const row = await db.prepare('SELECT value FROM store_settings WHERE key = ?')
      .bind('spin_wheel_config')
      .first<{ value: string }>();

    if (row && row.value) {
      const parsed = JSON.parse(row.value);
      return {
        ...DEFAULT_SPIN_WHEEL_CONFIG,
        ...parsed,
        slices: Array.isArray(parsed.slices) && parsed.slices.length >= 2
          ? parsed.slices
          : DEFAULT_SPIN_WHEEL_CONFIG.slices,
      };
    }
  } catch (err) {
    console.warn('[D1 Get Spin Wheel Config Warning]:', err);
  }
  return DEFAULT_SPIN_WHEEL_CONFIG;
}

export async function updateSpinWheelConfig(newConfig: Partial<SpinWheelConfig>): Promise<SpinWheelConfig> {
  const current = await getSpinWheelConfig();
  const updated: SpinWheelConfig = {
    ...current,
    ...newConfig,
    slices: Array.isArray(newConfig.slices) && newConfig.slices.length >= 2
      ? newConfig.slices
      : current.slices,
  };

  try {
    await ensureSettingsTable();
    const jsonValue = JSON.stringify(updated);
    await db.prepare(`
      INSERT INTO store_settings (key, value, updated_at)
      VALUES ('spin_wheel_config', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_at = CURRENT_TIMESTAMP
    `).bind(jsonValue).run();
  } catch (err) {
    console.warn('[D1 Update Spin Wheel Config Warning]:', err);
  }
  return updated;
}
