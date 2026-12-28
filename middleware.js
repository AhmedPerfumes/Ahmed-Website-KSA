// import createMiddleware from 'next-intl/middleware';
// import {routing} from './i18n/routing';

// // Minimal, locale-only middleware (no GeoIP)
// export default createMiddleware(routing);

// // Match internationalized pathnames and exclude API/static assets
// export const config = {
//   matcher: [
//     '/',
//     '/(ar|en)/:path*',
//     '/((?!api/|_next/static|_next/image|favicon.ico|assets).*)'
//   ]
// };

import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextResponse } from 'next/server';

const intlMiddleware = createMiddleware(routing);

// Lowercase a path while leaving percent-encoded bytes (e.g. %D8%A7) untouched
const lowerPath = (p) => p.replace(/%[0-9a-fA-F]{2}|[^%]+|%/g, (m) => (m[0] === '%' && m.length === 3 ? m : m.toLowerCase()));

export default function middleware(request) {
  const { pathname } = request.nextUrl;
  const lower = lowerPath(pathname);
  if (lower !== pathname) {
    const url = request.nextUrl.clone();
    url.pathname = lower;
    return NextResponse.redirect(url, 301);
  }
  return intlMiddleware(request);
}

export const config = {
  matcher: [
    '/',
    '/(ar|en)/((?!maplibre|assets|.*\\..*).*)',
    '/((?!api/|_next/static|_next/image|favicon.ico|assets|robots.txt|llms.txt|sitemap.xml|maplibre|.*\\..*).*)'
  ]
};
