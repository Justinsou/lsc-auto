import { NextResponse, type NextRequest } from 'next/server';
import type Stripe from 'stripe';
import { getBooking, updateBooking } from '@/lib/bookings';
import { getStripe } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

// Webhook Stripe : confirme le rendez-vous au paiement, libère le créneau si la session expire.
// En local : stripe listen --forward-to localhost:3000/api/stripe/webhook
export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return NextResponse.json({ error: 'not configured' }, { status: 501 });

  const signature = req.headers.get('stripe-signature');
  if (!signature) return NextResponse.json({ error: 'signature' }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch (err) {
    console.error('[webhook] signature invalide', err);
    return NextResponse.json({ error: 'signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object;
    const id = session.metadata?.bookingId;
    if (id && session.payment_status === 'paid') {
      const b = await getBooking(id);
      if (b && b.status !== 'confirmed') await updateBooking(id, { status: 'confirmed', expiresAt: null, stripeSessionId: session.id });
      // TODO : envoyer le courriel de confirmation (Resend, Postmark…) et notifier le garage.
    }
  }

  if (event.type === 'checkout.session.expired') {
    const id = event.data.object.metadata?.bookingId;
    if (id) {
      const b = await getBooking(id);
      if (b?.status === 'hold') await updateBooking(id, { status: 'cancelled' });
    }
  }

  return NextResponse.json({ received: true });
}
