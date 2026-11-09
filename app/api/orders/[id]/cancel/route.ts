import { NextRequest, NextResponse } from 'next/server';
import { getOrderById, updateOrderStatus } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/clerk-auth';
import { safeErrorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/security';
import { logSecurityEvent } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await getAuthenticatedUser(req);
    if (!authUser) {
      return unauthorizedResponse('Authentication required to cancel an order');
    }

    const { id } = params;
    if (!id) {
      return safeErrorResponse('Missing order ID', 400);
    }

    const order = await getOrderById(id);
    if (!order) {
      return safeErrorResponse('Order not found', 404);
    }

    // Verify ownership or admin privilege
    if (authUser.role !== 'admin' && order.user_id !== authUser.id) {
      logSecurityEvent('UNAUTHORIZED_ACCESS', 'User attempted to cancel another user order', {
        userId: authUser.id,
        endpoint: `/api/orders/${id}/cancel`,
      });
      return safeErrorResponse('Order not found', 404);
    }

    // Check if eligible for cancellation
    const cancellableStatuses = ['Placed', 'Processing'];
    if (!cancellableStatuses.includes(order.status)) {
      return safeErrorResponse(
        `Order cannot be cancelled because it is already marked as ${order.status}. Contact concierge hotline (+91 8310274918) for returns.`,
        400
      );
    }

    // Update status to Cancelled (which automatically restores variant inventory in updateOrderStatus)
    await updateOrderStatus(order.id, 'Cancelled');

    const updated = await getOrderById(order.id);

    return NextResponse.json({
      success: true,
      message: 'Order has been successfully cancelled and inventory restored.',
      order: updated,
    });
  } catch (error) {
    console.error('[API Order Cancel] Error:', error);
    return safeErrorResponse('Unable to cancel order at this time', 500);
  }
}
