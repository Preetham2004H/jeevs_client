import { NextRequest, NextResponse } from 'next/server';
import { getDealOfTheWeek, updateDealOfTheWeek } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const deal = await getDealOfTheWeek();
    return NextResponse.json({ success: true, deal });
  } catch (error) {
    console.error('[API /api/admin/deal-of-the-week GET Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch deal of the week' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const deal = await updateDealOfTheWeek(body);
    return NextResponse.json({ success: true, deal, message: 'Deal of the Week updated successfully' });
  } catch (error) {
    console.error('[API /api/admin/deal-of-the-week POST Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update deal of the week' },
      { status: 500 }
    );
  }
}
