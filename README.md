<div align="center">

# YourMap

**Crea, personalizza e condividi mappe tematiche — con il supporto dell'AI.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Firebase](https://img.shields.io/badge/Firebase-13-orange?logo=firebase)](https://firebase.google.com)
[![Groq AI](https://img.shields.io/badge/Groq-llama--3.3--70b-purple)](https://groq.com)
[![Mapbox](https://img.shields.io/badge/Mapbox-GL-00D4FF?logo=mapbox)](https://mapbox.com)
[![Tests](https://img.shields.io/badge/Tests-7%20passed-brightgreen?logo=vitest)](https://vitest.dev)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

[**Demo Live →**](https://yourmap-khaki.vercel.app)

</div>

---

## Cos'è YourMap?

YourMap è un'applicazione web full-stack che permette agli utenti di **salvare ricordi su una mappa interattiva reale**, organizzarli per tema e condividerli in tempo reale con altre persone. Ogni ricordo può essere arricchito da un **assistente AI** (basato su Llama 3 di Groq) che legge una descrizione in linguaggio naturale e genera automaticamente titolo, descrizione, emoji pin e geocodifica l'indirizzo in coordinate geografiche.

Realizzato come progetto portfolio per dimostrare sviluppo full-stack di livello produzione: TypeScript end-to-end, autenticazione server-side, sincronizzazione database in tempo reale, integrazione AI con output strutturato, cloud storage, sicurezza a livello di route, PWA e una suite di test completa.

---

## Funzionalità

### Core
- **🗺️ Mappe interattive** — Mapbox GL JS con 6 stili (3 temi custom + satellite, strade, notte)
- **📍 Pin ricordi** — aggiungi ricordi con titolo, descrizione, data, emoji pin e foto opzionale
- **🔍 Adatta tutto** — un click per inquadrare tutti i pin nei limiti della mappa (`fitBounds`)
- **📱 UI responsive** — sidebar su desktop, drawer inferiore su mobile
- **🎨 Quattro temi** — Amore, Viaggi, Tesoro, Standard — ognuno con stile Mapbox distinto

### AI
- **🤖 Assistente AI per i ricordi** — descrivi un momento in linguaggio naturale; l'LLM compila titolo, descrizione, emoji pin e nome del luogo
- **📍 Geocodifica server-side** — il nome del luogo viene geocodificato tramite Mapbox Geocoding API (server-side, il token non viene mai esposto al client)
- **⚡ Groq LLM** — llama-3.3-70b-versatile con `response_format: { type: "json_object" }` per output strutturato affidabile
- **🚦 Rate limiting** — 10 richieste/minuto per IP sull'endpoint AI per proteggere i costi dell'API Groq

### Collaborazione
- **🔗 Sistema di inviti** — genera un codice di accesso e condividilo con chiunque per dargli accesso alla tua mappa
- **⚡ Sincronizzazione in tempo reale** — Firestore `onSnapshot` mantiene tutti i collaboratori sincronizzati istantaneamente senza polling o ricarica della pagina

### Autenticazione e Sicurezza
- **🔐 Firebase Authentication** — login e registrazione con email/password
- **🛡️ Middleware Next.js** — protezione delle route a livello Edge, reindirizza gli utenti non autenticati prima che la pagina venga renderizzata
- **🔑 Auth server-side** — ogni route API verifica il token Firebase ID tramite Admin SDK (helper `verifyAuth`)
- **📋 Regole di sicurezza Firestore** — proprietà e accesso applicati a livello di database
- **📦 Regole di sicurezza Storage** — upload limitati alla cartella personale, limite 5 MB, solo immagini

### Prodotto
- **📲 PWA** — installabile su mobile e desktop con manifest e icone personalizzate
- **🔍 SEO** — `robots.ts` + `sitemap.ts` per l'indicizzazione sui motori di ricerca
- **⚠️ Error boundary** — React error boundary avvolge l'intera app, evita crash completi della pagina
- **✅ Suite di test** — 7 unit test con Vitest che coprono la logica di autenticazione e il comportamento dell'endpoint AI

---

## Stack Tecnologico

| Categoria | Tecnologia | Motivo |
|---|---|---|
| Framework | Next.js 16 (App Router) | Server components, API routes, middleware, streaming |
| Linguaggio | TypeScript 5 | Type safety end-to-end |
| Stile | Tailwind CSS + shadcn/ui | Design system + classi utility |
| Auth | Firebase Authentication | Auth gestita con supporto Google OAuth |
| Database | Firestore (Admin SDK + Client SDK) | Subscriptions in tempo reale + admin server-side |
| Storage | Firebase Storage | Upload immagini con regole di sicurezza |
| AI | Groq API — llama-3.3-70b | Inferenza LLM veloce con JSON mode |
| Mappe | Mapbox GL JS / react-map-gl | Mappe completamente interattive con stili custom |
| Form | React Hook Form + Zod | Validazione schema + stato form tipizzato |
| Testing | Vitest | Unit test veloci, mock Firebase e fetch |
| PWA | @ducanh2912/next-pwa | Service worker, manifest, shell offline |
| Deploy | Vercel | CI/CD su push, Edge middleware, variabili d'ambiente |

---

## Architettura

```
YourMap/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx          # Accesso email/password
│   │   ├── register/page.tsx       # Creazione nuovo account
│   │   └── reset-password/page.tsx # Recupero password
│   ├── (dashboard)/
│   │   └── dashboard/page.tsx      # Griglia mappe + crea/unisciti a una mappa
│   ├── [mapId]/page.tsx            # Vista mappa a schermo intero
│   ├── api/
│   │   ├── maps/route.ts           # GET / POST / DELETE mappe
│   │   ├── memories/route.ts       # GET / POST / PUT / DELETE ricordi
│   │   └── ai/
│   │       └── suggest-memory/route.ts  # Groq AI + geocodifica
│   ├── layout.tsx                  # Layout root (font, provider, error boundary)
│   ├── page.tsx                    # Landing page
│   ├── robots.ts                   # SEO robots
│   └── sitemap.ts                  # SEO sitemap
├── components/
│   ├── shared/
│   │   ├── MapCard.tsx             # Card anteprima mappa con bande tematiche colorate
│   │   ├── MemoryModal.tsx         # Crea / modifica ricordo con assistente AI
│   │   ├── MemoryListItem.tsx      # Riga ricordo nella sidebar / drawer
│   │   ├── CreateMapModal.tsx      # Form nuova mappa
│   │   ├── JoinMapModal.tsx        # Unisciti tramite codice invito
│   │   ├── ShareCodeModal.tsx      # Mostra + copia codice invito
│   │   ├── UserNav.tsx             # Dropdown avatar con logout
│   │   ├── ErrorBoundary.tsx       # React error boundary
│   │   └── Footer.tsx
│   └── ui/                         # Primitivi shadcn/ui
├── lib/
│   ├── firebase/
│   │   ├── admin.ts                # Firebase Admin SDK (solo server)
│   │   └── client.ts               # Firebase Client SDK (browser)
│   ├── hooks/
│   │   └── useAuth.tsx             # AuthProvider + hook useAuth
│   └── utils/
│       ├── api-auth.ts             # Helper DRY verifyAuth()
│       └── rate-limit.ts           # Rate limiter in-memory a finestra scorrevole
├── types/index.ts                  # Interfacce TypeScript globali
├── middleware.ts                   # Edge middleware — protezione route
├── firestore.rules                 # Regole di sicurezza Firestore
├── storage.rules                   # Regole di sicurezza Firebase Storage
└── vitest.config.ts
```

---

## Come è stato costruito

### 1. Autenticazione — due livelli

L'autenticazione funziona a due livelli indipendenti:

**Edge middleware** (`middleware.ts`) legge un cookie `session` e reindirizza le richieste non autenticate a `/login` prima che qualsiasi server component o API handler venga eseguito. Il cookie viene scritto da `AuthProvider` ogni volta che Firebase segnala un utente autenticato tramite `onIdTokenChanged`.

**Verifica route API** (`lib/utils/api-auth.ts`) verifica il token Firebase ID su ogni richiesta server tramite Admin SDK. Questo è il livello crittografico — il middleware è solo un'ottimizzazione UX.

```typescript
// Ogni route API segue esattamente questo schema — DRY, tipizzato, senza duplicazioni
export async function GET(request: Request) {
  const auth = await verifyAuth(request);
  if (auth instanceof NextResponse) return auth; // 401 o 403 già inviato
  const { uid } = auth;                          // garantito valido da qui in poi
  // ... logica handler
}
```

### 2. Assistente AI per i ricordi

La funzionalità tecnicamente più interessante. Quando un utente scrive una descrizione come *"il primo bacio con Sara sul ponte di Venezia"*, il backend:

1. Verifica l'autenticazione e applica il rate limit per IP (10 req/min)
2. Invia la descrizione all'API di Groq con un system prompt rigoroso e `response_format: { type: "json_object" }` per garantire JSON parsabile
3. Analizza la risposta strutturata: `{ title, description, pin, placeName }`
4. Se `placeName` non è null, lo geocodifica server-side tramite Mapbox Geocoding API, restituendo `{ lat, lng, displayName }`
5. Restituisce il suggerimento completo al client, che precompila il form del ricordo

Il modello e la geocodifica girano interamente server-side — nessuna chiave API viene mai inviata al browser.

```typescript
// Chiamata Groq con JSON mode — output strutturato garantito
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

### 3. Sincronizzazione in tempo reale

I ricordi si caricano tramite `onSnapshot` di Firestore — una connessione WebSocket persistente che invia aggiornamenti a tutti i client connessi istantaneamente. Il listener parte solo dopo che l'accesso alla mappa è stato verificato server-side (evita letture in tempo reale non autorizzate):

```typescript
// 1. Verifica accesso server-side prima
useEffect(() => {
  if (!token || !mapId) return;
  fetch(`/api/memories?mapId=${mapId}`, { headers: { Authorization: `Bearer ${token}` } })
    .then(res => { if (res.ok) return res.json(); throw new Error(); })
    .then(({ map }) => setMapData(map));   // mapData funge da gate di accesso
}, [token, mapId]);

// 2. Avvia il listener solo dopo aver confermato l'accesso
useEffect(() => {
  if (!mapId || !mapData) return;          // gate: non avviare senza accesso verificato
  const q = query(collection(db, 'memories'), where('mapId', '==', mapId));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const updated = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Memory[];
    setMemories(sortByDate(updated));
  });
  return () => unsubscribe();              // cleanup all'unmount
}, [mapId, mapData]);
```

### 4. Modello di sicurezza

Tre livelli indipendenti proteggono i dati:

| Livello | Cosa fa | Dove |
|---|---|---|
| Edge middleware | Blocca i render di pagina non autenticati | `middleware.ts` |
| Auth API | Verifica il token Firebase ID su ogni richiesta | `lib/utils/api-auth.ts` |
| Regole Firestore | Applica la proprietà a livello DB | `firestore.rules` |
| Regole Storage | Limita gli upload per uid, dimensione e MIME | `storage.rules` |

Le regole Firestore usano lookup cross-document con `get()` per verificare l'accesso alla mappa dalla collection dei ricordi, senza fidarsi delle dichiarazioni del client:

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

### 5. Eliminazione a cascata della mappa

Quando una mappa viene eliminata, l'API esegue una batch delete Firestore di tutti i ricordi associati prima di eliminare il documento mappa stesso — nessun dato orfano:

```typescript
const memoriesSnap = await adminDb.collection('memories').where('mapId', '==', mapId).get();
const batch = adminDb.batch();
for (const doc of memoriesSnap.docs) batch.delete(doc.ref);
await batch.commit();
await mapRef.delete();
```

### 6. Pulizia immagini all'eliminazione del ricordo

Quando un ricordo con foto viene eliminato, l'API estrae il percorso Firebase Storage dall'URL dell'immagine ed elimina il file dallo Storage prima di eliminare il documento Firestore — nessun file orfano nel bucket.

---

## Riferimento API

Tutti gli endpoint richiedono `Authorization: Bearer <firebase-id-token>`.

| Metodo | Endpoint | Descrizione |
|---|---|---|
| `GET` | `/api/maps` | Elenca tutte le mappe possedute o condivise con l'utente |
| `POST` | `/api/maps` | Crea una nuova mappa |
| `DELETE` | `/api/maps?mapId=` | Elimina la mappa + eliminazione a cascata di tutti i ricordi |
| `GET` | `/api/memories?mapId=` | Recupera tutti i ricordi di una mappa (con verifica accesso) |
| `POST` | `/api/memories` | Crea un nuovo ricordo |
| `PUT` | `/api/memories?memoryId=` | Aggiorna un ricordo (solo autore) |
| `DELETE` | `/api/memories?memoryId=` | Elimina ricordo + pulizia immagine Storage |
| `POST` | `/api/ai/suggest-memory` | AI: genera i campi del ricordo dalla descrizione |

---

## Test

```bash
npm test
```

```
✓ lib/utils/__tests__/api-auth.test.ts (3 test)
  ✓ restituisce 401 quando manca l'header Authorization
  ✓ restituisce 403 quando il token non è valido
  ✓ restituisce { uid } quando il token è valido

✓ app/api/ai/suggest-memory/__tests__/route.test.ts (4 test)
  ✓ restituisce 401 senza token
  ✓ restituisce 400 quando la descrizione è troppo corta
  ✓ restituisce 503 quando GROQ_API_KEY manca
  ✓ restituisce i campi corretti quando Groq risponde con successo

Test Files  2 passed (2)
Tests       7 passed (7)
Duration    ~150ms
```

I test usano `vi.mock` per stub di Firebase Admin e `vi.stubEnv` + mock di `global.fetch` per isolare ogni dipendenza esterna.

---

## Per iniziare

### Prerequisiti

- Node.js 18+
- Un progetto [Firebase](https://console.firebase.google.com) con Auth, Firestore e Storage abilitati
- Un access token [Mapbox](https://account.mapbox.com) (piano gratuito)
- Una chiave API [Groq](https://console.groq.com) (piano gratuito)

### Installazione

```bash
git clone https://github.com/LucaMureddu/YourMap.git
cd YourMap
npm install
```

Crea il file `.env.local`:

```env
# Firebase — client SDK (pubblico)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase — Admin SDK (solo server, mai esposto al client)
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
npm test           # esegui la suite di test
npm run build      # build di produzione
```

### Deploy delle regole di sicurezza Firestore

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project <your-project-id>
```

---

## Autore

**Luca Mureddu** — Sviluppatore Full-Stack AI

[GitHub](https://github.com/lucamureddu) · [Demo Live](https://yourmap-khaki.vercel.app)

---

## Licenza

MIT
