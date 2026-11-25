import { NextRequest, NextResponse } from 'next/server';
import { getSpinWheelConfig, updateSpinWheelConfig, getAllCouponsAdmin } from '@/lib/db';
import { verifyAdminSession } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await verifyAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const [config, coupons] = await Promise.all([
      getSpinWheelConfig(),
      getAllCouponsAdmin(),
    ]);
    return NextResponse.json({ success: true, config, coupons });
  } catch (error) {
    console.error('[API /api/admin/spin-wheel GET Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load spin wheel configuration' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    if (!Array.isArray(body.slices) || body.slices.length < 2) {
      return NextResponse.json(
        { success: false, message: 'At least 2 wheel slices are required.' },
        { status: 400 }
      );
    }

    const sanitizedSlices = body.slices.map((s: Record<string, unknown>, idx: number) => ({
      id: String(s.id || `slice-${Date.now()}-${idx}`),
      label: String(s.label || 'REWARD').trim(),
      coupon_code: String(s.coupon_code || '').trim().toUpperCase(),
      description: String(s.description || '').trim(),
      weight: Math.max(0, Number(s.weight ?? 10)),
      color: String(s.color || '#0C1427'),
      text_color: String(s.text_color || '#FFFFFF'),
      is_win: Boolean(s.is_win ?? Boolean(s.coupon_code)),
    }));

    const totalWeight = sanitizedSlices.reduce((acc: number, s: { weight: number }) => acc + s.weight, 0);
    if (totalWeight <= 0) {
      return NextResponse.json(
        { success: false, message: 'At least one slice must have a weight greater than 0.' },
        { status: 400 }
      );
    }

    const config = await updateSpinWheelConfig({
      is_active: Boolean(body.is_active),
      title: String(body.title || 'SPIN & UNLOCK PRIVILEGE').trim(),
      subtitle: String(body.subtitle || '').trim(),
      trigger_label: String(body.trigger_label || 'Spin & Win').trim(),
      slices: sanitizedSlices,
    });

    return NextResponse.json({
      success: true,
      config,
      message: 'Spin wheel configuration saved successfully.',
    });
  } catch (error) {
    console.error('[API /api/admin/spin-wheel POST Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to save spin wheel configuration' },
      { status: 500 }
    );
  }
}
