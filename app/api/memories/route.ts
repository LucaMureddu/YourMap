import { NextResponse } from 'next/server';
import { adminDb, adminStorage } from '@/lib/firebase/admin';
import { verifyAuth } from '@/lib/utils/api-auth';
import { Timestamp, GeoPoint } from 'firebase-admin/firestore';

// Estrae il percorso del file da un URL Firebase Storage
function extractStoragePath(imageUrl: string): string | null {
  try {
    const url = new URL(imageUrl);
    const segment = url.pathname.split('/o/')[1];
    if (!segment) return null;
    return decodeURIComponent(segment.split('?')[0]);
  } catch {
    return null;
  }
}

// GET /api/memories?mapId=...
// Sicurezza a 2 fasi:
// 1) AuthN: verifica token Firebase per ottenere uid
// 2) AuthZ: verifica che l'utente abbia permessi sulla mappa (owner o sharedWith)
export async function GET(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (auth instanceof NextResponse) return auth;
    const { uid } = auth;

    // Fase 2: Autorizzazione Mappa
    const { searchParams } = new URL(request.url);
    const mapId = searchParams.get('mapId');

    if (!mapId) {
      return NextResponse.json(
        { error: 'Bad Request - mapId è obbligatorio' },
        { status: 400 }
      );
    }

    const mapRef = adminDb.collection('maps').doc(mapId);
    const mapDoc = await mapRef.get();

    if (!mapDoc.exists) {
      return NextResponse.json(
        { error: 'Not Found - mappa inesistente' },
        { status: 404 }
      );
    }

    const mapData = mapDoc.data() as { ownerId?: string; sharedWith?: string[] } | undefined;
    const ownerId = mapData?.ownerId;
    const sharedWith = Array.isArray(mapData?.sharedWith) ? mapData!.sharedWith! : [];

    if (ownerId !== uid && !sharedWith.includes(uid)) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Fase 3: Query dei Dati (solo se autorizzato)
    const memoriesQuery = adminDb.collection('memories').where('mapId', '==', mapId);
    const querySnapshot = await memoriesQuery.get();

    const memories = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    // Risposta "premium": includi sia la mappa (con id) sia l'elenco dei ricordi
    const map = { id: mapDoc.id, ...mapDoc.data() };
    return NextResponse.json({ map, memories }, { status: 200 });
  } catch (error) {
    console.error('Errore nel recupero dei ricordi:', error);
    return NextResponse.json(
      { error: 'Errore interno del server' },
      { status: 500 }
    );
  }
}

// POST /api/memories
// Crea un nuovo Memory protetto: AuthN (token) + AuthZ (permesso sulla mappa)
export async function POST(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (auth instanceof NextResponse) return auth;
    const { uid } = auth;

    // Input
    const body = await request.json();
    const mapId: string | undefined = body?.mapId;
    const titleRaw: unknown = body?.title;
    const descriptionRaw: unknown = body?.description;
    const dateRaw: unknown = body?.date; // può essere ISO string o millis
    const locationRaw: unknown = body?.location; // { latitude, longitude }

    const title = typeof titleRaw === 'string' ? titleRaw.trim() : '';
    const description = typeof descriptionRaw === 'string' ? descriptionRaw.trim() : '';
    const pinRaw: unknown = body?.pin; // Emoji del pin

    if (!mapId || !title) {
      return NextResponse.json(
        { error: 'Bad Request - mapId e title sono obbligatori' },
        { status: 400 }
      );
    }

    // AuthZ: verifica che l'utente abbia accesso alla mappa
    const mapRef = adminDb.collection('maps').doc(mapId);
    const mapDoc = await mapRef.get();
    if (!mapDoc.exists) {
      return NextResponse.json(
        { error: 'Not Found - mappa inesistente' },
        { status: 404 }
      );
    }
    const mapData = mapDoc.data() as { ownerId?: string; sharedWith?: string[] } | undefined;
    const ownerId = mapData?.ownerId;
    const sharedWith = Array.isArray(mapData?.sharedWith) ? mapData!.sharedWith! : [];
    if (ownerId !== uid && !sharedWith.includes(uid)) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Normalizza location
    let location: GeoPoint | null = null;
    if (locationRaw && typeof locationRaw === 'object') {
      const lat = (locationRaw as any).latitude ?? (locationRaw as any).lat;
      const lng = (locationRaw as any).longitude ?? (locationRaw as any).lng;
      if (typeof lat === 'number' && typeof lng === 'number') {
        location = new GeoPoint(lat, lng);
      }
    }
    if (!location) {
      return NextResponse.json(
        { error: 'Bad Request - location deve contenere latitude e longitude numerici' },
        { status: 400 }
      );
    }

    // Normalizza date
    let date: Timestamp = Timestamp.now();
    if (typeof dateRaw === 'string') {
      const d = new Date(dateRaw);
      if (!isNaN(d.getTime())) {
        date = Timestamp.fromDate(d);
      }
    } else if (typeof dateRaw === 'number') {
      date = Timestamp.fromMillis(dateRaw);
    }

    // Normalizza pin (emoji) con default "❤️" se non fornito o non valido
    const pin = typeof pinRaw === 'string' && pinRaw.trim().length > 0 ? pinRaw.trim() : '❤️';

    // Crea documento
    const docRef = adminDb.collection('memories').doc();
    const createdAt = Timestamp.now();
    const newMemory = {
      id: docRef.id,
      mapId,
      userId: uid,
      title,
      description,
      date,
      location,
      pin,
      imageUrl: body?.imageUrl ?? null,
      createdAt,
    };

    await docRef.set(newMemory);
    return NextResponse.json(newMemory, { status: 201 });
  } catch (error) {
    console.error('Errore nella creazione del ricordo:', error);
    return NextResponse.json(
      { error: 'Errore interno del server' },
      { status: 500 }
    );
  }
}

// PUT /api/memories
// Aggiorna un Memory esistente: solo l'autore (userId === uid) può modificarlo
export async function PUT(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (auth instanceof NextResponse) return auth;
    const { uid } = auth;

    // Input
    const body = await request.json();
    const memoryId: string | undefined = body?.memoryId;
    if (!memoryId) {
      return NextResponse.json(
        { error: 'Bad Request - memoryId è obbligatorio' },
        { status: 400 }
      );
    }

    const memRef = adminDb.collection('memories').doc(memoryId);
    const memDoc = await memRef.get();
    if (!memDoc.exists) {
      return NextResponse.json(
        { error: 'Not Found - ricordo inesistente' },
        { status: 404 }
      );
    }

    const memData = memDoc.data() as { userId?: string } | undefined;
    if (!memData?.userId || memData.userId !== uid) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Prepara campi aggiornabili
    const updateData: Record<string, any> = {};
    if (typeof body?.title === 'string') {
      updateData.title = body.title.trim();
    }
    if (typeof body?.description === 'string') {
      updateData.description = body.description.trim();
    }
    if (typeof body?.pin === 'string') {
      const p = body.pin.trim();
      if (p.length > 0) {
        updateData.pin = p;
      }
    }
    if (body?.imageUrl !== undefined) {
      updateData.imageUrl = body.imageUrl;
    }
    if (body?.date !== undefined) {
      const dateRaw = body.date;
      if (typeof dateRaw === 'string') {
        const d = new Date(dateRaw);
        if (!isNaN(d.getTime())) {
          updateData.date = Timestamp.fromDate(d);
        }
      } else if (typeof dateRaw === 'number') {
        updateData.date = Timestamp.fromMillis(dateRaw);
      }
    }
    if (body?.location !== undefined && typeof body.location === 'object') {
      const lat = (body.location as any).latitude ?? (body.location as any).lat;
      const lng = (body.location as any).longitude ?? (body.location as any).lng;
      if (typeof lat === 'number' && typeof lng === 'number') {
        updateData.location = new GeoPoint(lat, lng);
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'Bad Request - nessun campo valido da aggiornare' },
        { status: 400 }
      );
    }

    await memRef.update(updateData);
    const updatedDoc = await memRef.get();
    return NextResponse.json({ id: updatedDoc.id, ...updatedDoc.data() }, { status: 200 });
  } catch (error) {
    console.error('Errore nell\'aggiornamento del ricordo:', error);
    return NextResponse.json(
      { error: 'Errore interno del server' },
      { status: 500 }
    );
  }
}

// DELETE /api/memories?memoryId=...
// Elimina un Memory: solo l'autore (userId === uid)
export async function DELETE(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (auth instanceof NextResponse) return auth;
    const { uid } = auth;

    const { searchParams } = new URL(request.url);
    const memoryId = searchParams.get('memoryId');
    if (!memoryId) {
      return NextResponse.json(
        { error: 'Bad Request - memoryId è obbligatorio' },
        { status: 400 }
      );
    }

    const memRef = adminDb.collection('memories').doc(memoryId);
    const memDoc = await memRef.get();
    if (!memDoc.exists) {
      return NextResponse.json(
        { error: 'Not Found - ricordo inesistente' },
        { status: 404 }
      );
    }

    const memData = memDoc.data() as { userId?: string } | undefined;
    if (!memData?.userId || memData.userId !== uid) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Cancella immagine da Storage se presente
    const imageUrl = memData && (memData as any).imageUrl;
    if (typeof imageUrl === 'string' && imageUrl.length > 0) {
      const storagePath = extractStoragePath(imageUrl);
      if (storagePath) {
        try {
          await adminStorage.bucket().file(storagePath).delete();
        } catch (storageErr) {
          // Non blocchiamo la cancellazione del documento se lo Storage fallisce
          console.warn('Impossibile cancellare immagine da Storage:', storageErr);
        }
      }
    }

    await memRef.delete();
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Errore nella cancellazione del ricordo:', error);
    return NextResponse.json(
      { error: 'Errore interno del server' },
      { status: 500 }
    );
  }
}