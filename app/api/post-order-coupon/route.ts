import { NextResponse } from 'next/server';
import { getPostOrderCouponConfig, getCouponByCode } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = await getPostOrderCouponConfig();
    if (!config || !config.is_active) {
      return NextResponse.json({ success: true, active: false, config: null });
    }

    // Optionally fetch live coupon data to ensure it's authentic and active
    let couponDetails = null;
    if (config.coupon_code) {
      couponDetails = await getCouponByCode(config.coupon_code);
    }

    return NextResponse.json({
      success: true,
      active: true,
      config,
      couponDetails,
    });
  } catch (error) {
    console.error('[API /api/post-order-coupon GET Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to retrieve post-order reward coupon' },
      { status: 500 }
    );
  }
}
