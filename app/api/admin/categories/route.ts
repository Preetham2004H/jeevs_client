import { NextRequest, NextResponse } from 'next/server';
import { getCategoriesWithCounts, saveCategoryAdmin } from '@/lib/db';
import { verifyAdminSession } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await verifyAdminSession(req);
  if (!auth.authorized) return auth.response;

  try {
    const categories = await getCategoriesWithCounts();
    return NextResponse.json({ success: true, categories });
  } catch (error) {
    console.error('[API Admin Categories GET] Error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await verifyAdminSession(req);
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    if (!body?.id) {
      return NextResponse.json({ success: false, message: 'Category ID is required' }, { status: 400 });
    }

    const updated = await saveCategoryAdmin(body);
    if (!updated) {
      return NextResponse.json({ success: false, message: 'Could not update category in database' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Category updated successfully' });
  } catch (error) {
    console.error('[API Admin Categories PUT] Error:', error);
    return NextResponse.json({ success: false, message: 'Failed to update category' }, { status: 500 });
  }
}
