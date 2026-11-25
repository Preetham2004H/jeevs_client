import { NextResponse } from 'next/server';
import { getSpinWheelConfig } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = await getSpinWheelConfig();
    if (!config.is_active) {
      return NextResponse.json({ success: true, active: false, config: null });
    }
    return NextResponse.json({ success: true, active: true, config });
  } catch (error) {
    console.error('[API /api/spin-wheel GET Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to retrieve spin wheel configuration' },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const config = await getSpinWheelConfig();
    if (!config.is_active || !config.slices.length) {
      return NextResponse.json(
        { success: false, message: 'Spin & Win is currently inactive.' },
        { status: 400 }
      );
    }

    const totalWeight = config.slices.reduce((sum, s) => sum + Math.max(0, Number(s.weight || 0)), 0);
    if (totalWeight <= 0) {
      return NextResponse.json({
        success: true,
        winningIndex: 0,
        slice: config.slices[0],
      });
    }

    let random = Math.random() * totalWeight;
    let winningIndex = 0;

    for (let i = 0; i < config.slices.length; i++) {
      const w = Math.max(0, Number(config.slices[i].weight || 0));
      if (random < w) {
        winningIndex = i;
        break;
      }
      random -= w;
    }

    return NextResponse.json({
      success: true,
      winningIndex,
      slice: config.slices[winningIndex],
    });
  } catch (error) {
    console.error('[API /api/spin-wheel POST Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Spin failed. Please try again.' },
      { status: 500 }
    );
  }
}
