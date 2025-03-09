import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const pathname = request.nextUrl.pathname;
  const id = pathname.split('/').pop();

  if (pathname.startsWith('/canvas-test/') && id) {
    response.headers.set('x-canvas-id', id);
  }

  return response;
}

export const config = {
  matcher: '/canvas-test/:id*',
};
