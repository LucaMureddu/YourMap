import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Lightweight session check for protected routes.
 *
 * The `session` cookie is a client-set flag written by AuthProvider
 * whenever Firebase Auth has an authenticated user. It is NOT a
 * cryptographic proof — real security lives in the API routes via
 * verifyAuth() (Firebase Admin SDK). This middleware is a UX layer
 * that prevents rendering protected pages before a redirect happens.
 */

// Routes that don't require authentication
const PUBLIC_PATHS = ['/', '/login', '/register', '/reset-password'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths, static files and API routes through
  if (
    PUBLIC_PATHS.includes(pathname) ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.includes('.')          // static files (favicon, images, etc.)
  ) {
    return NextResponse.next();
  }

  // Check for session cookie
  const session = request.cookies.get('session');
  if (!session?.value) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Run on all paths except Next.js internals
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
