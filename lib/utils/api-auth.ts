import { NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase/admin';

type AuthSuccess = { uid: string };
type AuthFailure = NextResponse;

/**
 * Verifica il token Firebase dal header Authorization.
 * Restituisce { uid } in caso di successo, o una NextResponse di errore.
 *
 * Uso nelle route:
 *   const auth = await verifyAuth(request);
 *   if (auth instanceof NextResponse) return auth;
 *   const { uid } = auth;
 */
export async function verifyAuth(request: Request): Promise<AuthSuccess | AuthFailure> {
  const authorization = request.headers.get('Authorization');
  const token = authorization?.split('Bearer ')[1];

  if (!token) {
    return NextResponse.json(
      { error: 'Unauthorized - Token mancante' },
      { status: 401 }
    );
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return { uid: decoded.uid };
  } catch {
    return NextResponse.json(
      { error: 'Forbidden - Token non valido o scaduto' },
      { status: 403 }
    );
  }
}
