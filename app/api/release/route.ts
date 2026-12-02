import { NextResponse, type NextRequest } from 'next/server';
import { getBooking, updateBooking } from '@/lib/bookings';

export const dynamic = 'force-dynamic';

// POST /api/release { id } — libère une réservation temporaire après un paiement annulé.
// N'affecte jamais un rendez-vous confirmé.
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  if (!body?.id || !/^[0-9a-f-]{36}$/.test(body.id)) return NextResponse.json({ ok: false }, { status: 400 });
  const b = await getBooking(body.id);
  if (b?.status === 'hold') await updateBooking(b.id, { status: 'cancelled' });
  return NextResponse.json({ ok: true });
}
