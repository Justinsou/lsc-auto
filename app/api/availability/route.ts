import { NextResponse, type NextRequest } from 'next/server';
import { busyOn } from '@/lib/bookings';
import { isBookableDay, slotsFor } from '@/lib/schedule';
import { isServiceId, SERVICES } from '@/lib/services';

export const dynamic = 'force-dynamic';

// GET /api/availability?service=inspection&date=2026-12-08
export async function GET(req: NextRequest) {
  const service = req.nextUrl.searchParams.get('service');
  const date = req.nextUrl.searchParams.get('date') ?? '';
  if (!isServiceId(service)) return NextResponse.json({ error: 'service' }, { status: 400 });
  if (!isBookableDay(date)) return NextResponse.json({ date, slots: [] });

  const slots = slotsFor(date, SERVICES[service].durationMin, await busyOn(date));
  return NextResponse.json({ date, slots }, { headers: { 'Cache-Control': 'no-store' } });
}
