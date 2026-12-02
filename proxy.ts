import { NextResponse, type NextRequest } from 'next/server';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n';

// Redirige les chemins sans langue (/ , /reserver) vers /fr/… ou /en/… selon le navigateur.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;

  const accept = request.headers.get('accept-language') ?? '';
  const preferred = accept
    .split(',')
    .map((p) => p.trim().slice(0, 2).toLowerCase())
    .find((l) => (LOCALES as readonly string[]).includes(l));
  const locale = preferred ?? DEFAULT_LOCALE;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!api|_next|brand|images|icon|apple-icon|favicon|.*\\..*).*)'],
};
