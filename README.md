<div align="center">

# YourMap

**Create, customize and share thematic maps — powered by AI.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Firebase](https://img.shields.io/badge/Firebase-13-orange?logo=firebase)](https://firebase.google.com)
[![Groq AI](https://img.shields.io/badge/Groq-llama--3.3--70b-purple)](https://groq.com)
[![Mapbox](https://img.shields.io/badge/Mapbox-GL-00D4FF?logo=mapbox)](https://mapbox.com)
[![Tests](https://img.shields.io/badge/Tests-7%20passed-brightgreen?logo=vitest)](https://vitest.dev)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

[**Live Demo →**](https://yourmap-khaki.vercel.app)

</div>

---

## What is YourMap?

YourMap is a full-stack web application that lets users **pin memories to a real interactive map**, organize them by theme, and share them in real time with other people. Each memory can be enriched by an **AI assistant** (powered by Groq's Llama 3) that reads a natural-language description and automatically generates a title, description, emoji pin, and geocodes the address into map coordinates.

Built as a portfolio project to demonstrate production-grade full-stack development: end-to-end TypeScript, server-side authentication, real-time database sync, AI integration with structured output, cloud storage, route-level security, PWA, and a complete test suite.

---

## Features

### Core
- **🗺️ Interactive maps** — Mapbox GL JS with 6 styles (3 custom-designed themes + satellite, streets, night)
- **📍 Memory pins** — add memories with title, description, date, emoji pin and optional photo
- **🔍 Fit all** — one-click to fly the camera and fit all pins within bounds (`fitBounds`)
- **📱 Responsive UI** — sidebar on desktop, bottom drawer on mobile
- **🎨 Four themes** — Amore, Viaggi, Tesoro, Standard — each with distinct Mapbox style

### AI
- **🤖 AI memory assistant** — describe a moment in natural language; the LLM fills in title, description, pin emoji, and place name
- **📍 Server-side geocoding** — the place name is geocoded via Mapbox Geocoding API (server-side, token never exposed to client)
- **⚡ Groq LLM** — llama-3.3-70b-versatile with `response_format: { type: "json_object" }` for reliable structured output
- **🚦 Rate limiting** — 10 requests/minute per IP on the AI endpoint to protect Groq API costs

### Collaboration
- **🔗 Invite system** — generate a join code; share it with anyone to give them access to your map
- **⚡ Real-time sync** — Firestore `onSnapshot` keeps all collaborators in sync instantly without polling or page refresh

### Auth & Security
- **🔐 Firebase Authentication** — email/password login and registration
- **🛡️ Next.js middleware** — Edge-level route protection redirects unauthenticated users before the page renders
- **🔑 Server-side auth** — every API route verifies the Firebase ID token via Admin SDK (`verifyAuth` helper)
- **📋 Firestore Security Rules** — ownership and access enforced at database level
- **📦 Storage Security Rules** — uploads restricted to own folder, 5 MB limit, images only

### Product
- **📲 PWA** — installable on mobile and desktop with custom manifest and icons
- **🔍 SEO** — `robots.ts` + `sitemap.ts` for search engine indexing
- **⚠️ Error boundary** — React error boundary wraps the entire app, prevents full-page crashes
- **✅ Test suite** — 7 unit tests with Vitest covering auth logic and AI endpoint behaviour

---

## Tech Stack

| Category | Technology | Why |
|---|---|---|
| Framework | Next.js 16 (App Router) | Server components, API routes, middleware, streaming |
| Language | TypeScript 5 | End-to-end type safety |
| Styling | Tailwind CSS + shadcn/ui | Design system + utility classes |
| Auth | Firebase Authentication | Managed auth with Google OAuth support |
| Database | Firestore (Admin SDK + Client SDK) | Real-time subscriptions + server-side admin |
| Storage | Firebase Storage | Image uploads with security rules |
| AI | Groq API — llama-3.3-70b | Fast LLM inference with JSON mode |
| Maps | Mapbox GL JS / react-map-gl | Fully interactive maps with custom styles |
| Forms | React Hook Form + Zod | Schema validation + typed form state |
| Testing | Vitest | Fast unit tests, mocks Firebase and fetch |
| PWA | @ducanh2912/next-pwa | Service worker, manifest, offline shell |
| Deployment | Vercel | CI/CD on push, Edge middleware, env vars |

---

## Architecture

```
YourMap/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx          # Email/password sign-in
│   │   ├── register/page.tsx       # New account creation
│   │   └── reset-password/page.tsx # Password recovery
│   ├── (dashboard)/
│   │   └── dashboard/page.tsx      # Map grid + create/join map
│   ├── [mapId]/page.tsx            # Full-screen map view
│   ├── api/
│   │   ├── maps/route.ts           # GET / POST / DELETE maps
│   │   ├── memories/route.ts       # GET / POST / PUT / DELETE memories
│   │   └── ai/
│   │       └── suggest-memory/route.ts  # Groq AI + geocoding
│   ├── layout.tsx                  # Root layout (fonts, providers, error boundary)
│   ├── page.tsx                    # Landing page
│   ├── robots.ts                   # SEO robots
│   └── sitemap.ts                  # SEO sitemap
├── components/
│   ├── shared/
│   │   ├── MapCard.tsx             # Map preview card with colored theme bands
│   │   ├── MemoryModal.tsx         # Create / edit memory with AI assistant
│   │   ├── MemoryListItem.tsx      # Memory row in sidebar / drawer
│   │   ├── CreateMapModal.tsx      # New map form
│   │   ├── JoinMapModal.tsx        # Join via invite code
│   │   ├── ShareCodeModal.tsx      # Display + copy invite code
│   │   ├── UserNav.tsx             # Avatar dropdown with logout
│   │   ├── ErrorBoundary.tsx       # React error boundary
│   │   └── Footer.tsx
│   └── ui/                         # shadcn/ui primitives
├── lib/
│   ├── firebase/
│   │   ├── admin.ts                # Firebase Admin SDK (server-only)
│   │   └── client.ts               # Firebase Client SDK (browser)
│   ├── hooks/
│   │   └── useAuth.tsx             # AuthProvider + useAuth hook
│   └── utils/
│       ├── api-auth.ts             # verifyAuth() DRY helper
│       └── rate-limit.ts           # In-memory sliding-window rate limiter
├── types/index.ts                  # Global TypeScript interfaces
├── middleware.ts                   # Edge middleware — route protection
├── firestore.rules                 # Firestore security rules
├── storage.rules                   # Firebase Storage security rules
└── vitest.config.ts
```

---

## How It Was Built

### 1. Authentication — two layers

Authentication works at two independent levels:

**Edge middleware** (`middleware.ts`) reads a `session` cookie and redirects unauthenticated requests to `/login` before any server component or API handler runs. The cookie is written by `AuthProvider` whenever Firebase reports an authenticated user via `onIdTokenChanged`.

**API route verification** (`lib/utils/api-auth.ts`) verifies the Firebase ID token on every server request using the Admin SDK. This is the cryptographic layer — the middleware is just a UX optimization.

```typescript
// Every API route follows this exact pattern — DRY, typed, no duplication
export async function GET(request: Request) {
  const auth = await verifyAuth(request);
  if (auth instanceof NextResponse) return auth; // 401 or 403 already sent
  const { uid } = auth;                          // guaranteed valid from here
  // ... handler logic
}
```

### 2. AI Memory Assistant

The most technically interesting feature. When a user types a description like *"il primo bacio con Sara sul ponte di Venezia"*, the backend:

1. Verifies auth and rate-limits the IP (10 req/min)
2. Sends the description to Groq's API with a strict system prompt and `response_format: { type: "json_object" }` to guarantee parseable JSON
3. Parses the structured response: `{ title, description, pin, placeName }`
4. If `placeName` is non-null, geocodes it server-side via Mapbox Geocoding API, returning `{ lat, lng, displayName }`
5. Returns the full suggestion to the client, which pre-fills the memory form

The model and geocoding run entirely server-side — no API keys are ever sent to the browser.

```typescript
// Groq call with JSON mode — structured output guaranteed
const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
  method: "POST",
  headers: { Authorization: `Bearer ${groqApiKey}` },
  body: JSON.stringify({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: description }],
    response_format: { type: "json_object" },
    temperature: 0.7,
    max_tokens: 512,
  }),
});
```

### 3. Real-time Sync

Memories load via Firestore's `onSnapshot` — a persistent WebSocket connection that pushes updates to all connected clients instantly. The listener starts only after map access has been verified server-side (prevents unauthorised real-time reads):

```typescript
// 1. Verify access server-side first
useEffect(() => {
  if (!token || !mapId) return;
  fetch(`/api/memories?mapId=${mapId}`, { headers: { Authorization: `Bearer ${token}` } })
    .then(res => { if (res.ok) return res.json(); throw new Error(); })
    .then(({ map }) => setMapData(map));   // mapData acts as the access gate
}, [token, mapId]);

// 2. Only start the listener once access is confirmed
useEffect(() => {
  if (!mapId || !mapData) return;          // gate: don't start without verified access
  const q = query(collection(db, 'memories'), where('mapId', '==', mapId));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const updated = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Memory[];
    setMemories(sortByDate(updated));
  });
  return () => unsubscribe();              // cleanup on unmount
}, [mapId, mapData]);
```

### 4. Security Model

Three independent layers protect data:

| Layer | What it does | Where |
|---|---|---|
| Edge middleware | Blocks unauthenticated page renders | `middleware.ts` |
| API auth | Verifies Firebase ID token on every request | `lib/utils/api-auth.ts` |
| Firestore rules | Enforces ownership at DB level | `firestore.rules` |
| Storage rules | Restricts uploads by uid, size and MIME | `storage.rules` |

Firestore rules use `get()` cross-document lookups to verify map access from within the memories collection, without trusting the client's claims:

```
match /memories/{memoryId} {
  allow read: if request.auth != null &&
    get(/databases/$(database)/documents/maps/$(resource.data.mapId))
      .data.ownerId == request.auth.uid ||
    request.auth.uid in
      get(/databases/$(database)/documents/maps/$(resource.data.mapId))
        .data.sharedWith;
}
```

### 5. Map deletion cascade

When a map is deleted, the API performs a Firestore batch delete of all associated memories before deleting the map document itself — ensuring no orphaned data:

```typescript
const memoriesSnap = await adminDb.collection('memories').where('mapId', '==', mapId).get();
const batch = adminDb.batch();
for (const doc of memoriesSnap.docs) batch.delete(doc.ref);
await batch.commit();
await mapRef.delete();
```

### 6. Image cleanup on memory delete

When a memory with a photo is deleted, the API extracts the Firebase Storage path from the image URL and deletes the file from Storage before deleting the Firestore document — no orphaned files left in the bucket.

---

## API Reference

All endpoints require `Authorization: Bearer <firebase-id-token>`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/maps` | List all maps owned by or shared with the user |
| `POST` | `/api/maps` | Create a new map |
| `DELETE` | `/api/maps?mapId=` | Delete map + cascade delete all memories |
| `GET` | `/api/memories?mapId=` | Get all memories for a map (access-verified) |
| `POST` | `/api/memories` | Create a new memory |
| `PUT` | `/api/memories?memoryId=` | Update a memory (author only) |
| `DELETE` | `/api/memories?memoryId=` | Delete memory + Storage image cleanup |
| `POST` | `/api/ai/suggest-memory` | AI: generate memory fields from description |

---

## Tests

```bash
npm test
```

```
✓ lib/utils/__tests__/api-auth.test.ts (3 tests)
  ✓ returns 401 when Authorization header is missing
  ✓ returns 403 when token is invalid
  ✓ returns { uid } when token is valid

✓ app/api/ai/suggest-memory/__tests__/route.test.ts (4 tests)
  ✓ returns 401 without token
  ✓ returns 400 when description is too short
  ✓ returns 503 when GROQ_API_KEY is missing
  ✓ returns correct fields when Groq responds successfully

Test Files  2 passed (2)
Tests       7 passed (7)
Duration    ~150ms
```

Tests use `vi.mock` to stub Firebase Admin and `vi.stubEnv` + `global.fetch` mocks to isolate every external dependency.

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Firebase](https://console.firebase.google.com) project with Auth, Firestore and Storage enabled
- A [Mapbox](https://account.mapbox.com) access token (free tier)
- A [Groq](https://console.groq.com) API key (free tier)

### Setup

```bash
git clone https://github.com/LucaMureddu/YourMap.git
cd yourmap
npm install
```

Create `.env.local`:

```env
# Firebase — client SDK (public)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase — Admin SDK (server-only, never exposed to client)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# Mapbox
NEXT_PUBLIC_MAPBOX_TOKEN=

# Groq AI
GROQ_API_KEY=
```

```bash
npm run dev        # → http://localhost:3000
npm test           # run test suite
npm run build      # production build
```

### Deploy Firestore Security Rules

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project <your-project-id>
```

---

## Author

**Luca Mureddu** — Full-Stack AI Developer

[GitHub](https://github.com/lucamureddu) · [Live Demo](https://yourmap-khaki.vercel.app)

---

## License

MIT
