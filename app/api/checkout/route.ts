import { NextResponse, type NextRequest } from 'next/server';
import { createBooking, updateBooking } from '@/lib/bookings';
import { bookingSchema } from '@/lib/booking-schema';
import { getDict } from '@/lib/i18n';
import { isBookableDay, slotsFor } from '@/lib/schedule';
import { SERVICES, type ServiceId } from '@/lib/services';
import { BOOKING, SITE } from '@/lib/site';
import { getStripe } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

// POST /api/checkout — crée une réservation temporaire puis une session Stripe Checkout pour le dépôt.
export async function POST(req: NextRequest) {
  const parsed = bookingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid', issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) }, { status: 400 });
  }
  const input = parsed.data;
  const service = SERVICES[input.serviceId as ServiceId];
  if (!isBookableDay(input.date)) return NextResponse.json({ error: 'slotTaken' }, { status: 409 });

  const stripe = getStripe();
  const demo = !stripe;
  const origin = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin || SITE.url;

  const booking = await createBooking(
    {
      serviceId: service.id,
      date: input.date,
      time: input.time,
      durationMin: service.durationMin,
      depositCents: service.depositCents,
      locale: input.locale,
      demo,
      status: demo ? 'confirmed' : 'hold',
      expiresAt: demo ? null : new Date(Date.now() + BOOKING.holdMinutes * 60_000).toISOString(),
      customer: input.customer,
      vehicle: input.vehicle,
    },
    (busy) => slotsFor(input.date, service.durationMin, busy).includes(input.time)
  );
  if (!booking) return NextResponse.json({ error: 'slotTaken' }, { status: 409 });

  if (demo) {
    return NextResponse.json({ url: `${origin}/${input.locale}/reserver/confirmation?booking=${booking.id}` });
  }

  const t = getDict(input.locale);
  const label = t.booking.deposit;
  const serviceName =
    service.id === 'inspection'
      ? t.inspection.priceLabel
      : t.services.items[service.id as 'carrosserie' | 'freins'].title;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: input.locale,
      customer_email: input.customer.email,
      client_reference_id: booking.id,
      expires_at: Math.floor(Date.parse(booking.expiresAt!) / 1000),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'cad',
            unit_amount: service.depositCents,
            product_data: {
              name: `${label} — ${serviceName}`,
              description: `LSC Auto · ${input.date} ${input.time}`,
            },
          },
        },
      ],
      metadata: { bookingId: booking.id, serviceId: service.id, date: input.date, time: input.time },
      payment_intent_data: { metadata: { bookingId: booking.id }, description: `LSC Auto — ${serviceName} ${input.date} ${input.time}` },
      success_url: `${origin}/${input.locale}/reserver/confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/${input.locale}/reserver?service=${service.id}&cancelled=1&booking=${booking.id}`,
    });
    await updateBooking(booking.id, { stripeSessionId: session.id });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('[checkout] Stripe error', err);
    await updateBooking(booking.id, { status: 'cancelled' });
    return NextResponse.json({ error: 'generic' }, { status: 502 });
  }
}
