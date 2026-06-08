import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextResponse } from 'next/server';

// Mock Firebase Admin BEFORE importing verifyAuth
vi.mock('@/lib/firebase/admin', () => ({
  adminAuth: {
    verifyIdToken: vi.fn(),
  },
}));

import { verifyAuth } from '../api-auth';
import { adminAuth } from '@/lib/firebase/admin';

const makeRequest = (authHeader?: string) =>
  new Request('http://localhost/api/test', {
    headers: authHeader ? { Authorization: authHeader } : {},
  });

describe('verifyAuth', () => {
  beforeEach(() => vi.clearAllMocks());

  it('restituisce 401 se manca l\'header Authorization', async () => {
    const result = await verifyAuth(makeRequest());
    expect(result).toBeInstanceOf(NextResponse);
    const res = result as NextResponse;
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toContain('Token mancante');
  });

  it('restituisce 403 se il token è invalido', async () => {
    vi.mocked(adminAuth.verifyIdToken).mockRejectedValueOnce(new Error('invalid token'));
    const result = await verifyAuth(makeRequest('Bearer token-non-valido'));
    expect(result).toBeInstanceOf(NextResponse);
    expect((result as NextResponse).status).toBe(403);
  });

  it('restituisce { uid } se il token è valido', async () => {
    vi.mocked(adminAuth.verifyIdToken).mockResolvedValueOnce({ uid: 'user-123' } as never);
    const result = await verifyAuth(makeRequest('Bearer token-valido'));
    expect(result).not.toBeInstanceOf(NextResponse);
    expect((result as { uid: string }).uid).toBe('user-123');
  });
});
