import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock Firebase Admin BEFORE importing the route
vi.mock('@/lib/firebase/admin', () => ({
  adminAuth: {
    verifyIdToken: vi.fn(),
  },
}));

import { POST } from '../route';
import { adminAuth } from '@/lib/firebase/admin';

const makeRequest = (body: object, token?: string) =>
  new Request('http://localhost/api/ai/suggest-memory', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

const mockGroqPayload = {
  choices: [{
    message: {
      content: JSON.stringify({
        title: 'Una serata magica',
        description: 'Era una sera di luglio, il vento era caldo e il cielo stellato.',
        pin: '✨',
        placeName: null,
      }),
    },
  }],
};

describe('POST /api/ai/suggest-memory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
  });

  it('restituisce 401 senza token', async () => {
    const res = await POST(makeRequest({ description: 'Un posto bellissimo vicino al mare' }));
    expect(res.status).toBe(401);
  });

  it('restituisce 400 se la descrizione è troppo corta (< 5 caratteri)', async () => {
    vi.mocked(adminAuth.verifyIdToken).mockResolvedValueOnce({ uid: 'u1' } as never);
    const res = await POST(makeRequest({ description: 'ciao' }, 'valid-token'));
    expect(res.status).toBe(400);
  });

  it('restituisce 503 se GROQ_API_KEY è assente', async () => {
    vi.mocked(adminAuth.verifyIdToken).mockResolvedValueOnce({ uid: 'u1' } as never);
    // GROQ_API_KEY non settata
    const res = await POST(makeRequest({ description: 'Una passeggiata al tramonto sul lungomare' }, 'valid-token'));
    expect(res.status).toBe(503);
  });

  it('restituisce i campi corretti quando Groq risponde correttamente', async () => {
    vi.mocked(adminAuth.verifyIdToken).mockResolvedValueOnce({ uid: 'u1' } as never);
    vi.stubEnv('GROQ_API_KEY', 'fake-key');

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockGroqPayload,
    } as Response);

    const res = await POST(
      makeRequest({ description: 'Una serata magica a Milano con la mia ragazza' }, 'valid-token')
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('title');
    expect(body).toHaveProperty('description');
    expect(body).toHaveProperty('pin');
    expect(typeof body.title).toBe('string');
    expect(typeof body.pin).toBe('string');
  });
});
