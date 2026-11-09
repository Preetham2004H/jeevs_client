import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  createOrderWithInventoryDeduction,
  getProductById,
  validateCouponForCheckout,
  getShippingSettings,
  calculateShippingFee,
} from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature');
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error('[Razorpay Webhook Error]: RAZORPAY_WEBHOOK_SECRET is not configured');
      return NextResponse.json({ success: false, message: 'Webhook secret not configured' }, { status: 500 });
    }

    if (!signature) {
      return NextResponse.json({ success: false, message: 'Missing webhook signature' }, { status: 400 });
    }

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (expectedSignature !== signature) {
      return NextResponse.json({ success: false, message: 'Invalid webhook signature' }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;

    // Handle payment.captured or order.paid
    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = payload.payload?.payment?.entity;
      const notes = paymentEntity?.notes || {};

      console.log('[Razorpay Webhook] Payment captured:', paymentEntity?.id);

      // If full order payload was attached in notes, re-calculate and verify
      if (notes.orderPayload) {
        try {
          const orderData = JSON.parse(notes.orderPayload);

          if (Array.isArray(orderData.items) && orderData.items.length > 0) {
            let serverSubtotal = 0;
            const verifiedItems = [];

            for (const item of orderData.items) {
              const productId = item.productId || item.product_id;
              const variantId = item.variantId || item.variant_id;
              const product = await getProductById(productId);
              if (!product) continue;

              const variant = product.variants?.find((v: { id: string }) => v.id === variantId);
              const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
              const unitPrice = Number(product.price);
              serverSubtotal += unitPrice * qty;

              verifiedItems.push({
                id: item.id || `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                order_id: orderData.id,
                product_id: product.id,
                variant_id: variantId,
                product_title: product.title,
                color_name: variant?.color_name || item.color_name || 'Standard',
                size: variant?.size || item.size || 'M',
                price: unitPrice,
                quantity: qty,
                image_url: variant?.image_url || item.image_url || '',
              });
            }

            let discountAmount = 0;
            const couponCode = orderData.coupon_code || orderData.couponCode;
            if (couponCode) {
              const couponRes = await validateCouponForCheckout(
                couponCode,
                serverSubtotal,
                orderData.user_id || orderData.userId
              );
              if (couponRes.valid && couponRes.discountAmount) {
                discountAmount = couponRes.discountAmount;
              }
            }

            const shippingSettings = await getShippingSettings();
            const shippingFee = calculateShippingFee(Math.max(0, serverSubtotal - discountAmount), shippingSettings);
            const verifiedTotalAmount = Math.max(1, Math.round(serverSubtotal - discountAmount + shippingFee));

            // Verify paymentEntity amount matches
            const paidPaise = Number(paymentEntity?.amount) || 0;
            const expectedPaise = verifiedTotalAmount * 100;

            if (paidPaise > 0 && Math.abs(paidPaise - expectedPaise) > 100) {
              console.error('[Razorpay Webhook] Paid amount mismatch. Expected paise:', expectedPaise, 'Paid:', paidPaise);
              return NextResponse.json({ success: false, message: 'Paid amount mismatch' }, { status: 400 });
            }

            orderData.subtotal = serverSubtotal;
            orderData.discount_amount = discountAmount;
            orderData.shipping_fee = shippingFee;
            orderData.total_amount = verifiedTotalAmount;
            orderData.items = verifiedItems;
          }

          await createOrderWithInventoryDeduction({
            ...orderData,
            payment_status: 'Paid',
            razorpay_payment_id: paymentEntity.id,
            razorpay_order_id: paymentEntity.order_id || orderData.razorpay_order_id,
          });
        } catch (err) {
          console.warn('[Webhook] Could not parse orderPayload in notes:', err);
        }
      }
    }

    return NextResponse.json({ success: true, received: true });
  } catch (error) {
    console.error('[Razorpay Webhook Error]:', error);
    return NextResponse.json({ success: false, message: 'Webhook processing error' }, { status: 500 });
  }
}
