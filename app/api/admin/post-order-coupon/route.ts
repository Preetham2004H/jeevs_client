import { NextRequest, NextResponse } from 'next/server';
import { getPostOrderCouponConfig, updatePostOrderCouponConfig, getAllCouponsAdmin } from '@/lib/db';
import { verifyAdminSession } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await verifyAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const config = await getPostOrderCouponConfig();
    const coupons = await getAllCouponsAdmin();
    return NextResponse.json({ success: true, config, coupons });
  } catch (error) {
    console.error('[API /api/admin/post-order-coupon GET Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch post-order coupon settings' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const config = await updatePostOrderCouponConfig(body);
    return NextResponse.json({
      success: true,
      config,
      message: 'Post-order reward coupon configuration updated successfully',
    });
  } catch (error) {
    console.error('[API /api/admin/post-order-coupon POST Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to save post-order coupon configuration' },
      { status: 500 }
    );
  }
}
