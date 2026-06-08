import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { verifyAuth } from '@/lib/utils/api-auth';
import admin from 'firebase-admin';
import type { LoveMap } from '@/types/index';

export async function GET(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (auth instanceof NextResponse) return auth;
    const { uid } = auth;

    // 3. Doppia query per recuperare tutte le mappe dell'utente
    const ownedQuery = adminDb.collection('maps').where('ownerId', '==', uid);
    const sharedQuery = adminDb.collection('maps').where('sharedWith', 'array-contains', uid);

    // Esegui entrambe le query in parallelo
    const [ownedSnapshot, sharedSnapshot] = await Promise.all([
      ownedQuery.get(),
      sharedQuery.get()
    ]);

    // 4. Mappa i risultati in array di oggetti
    const ownedMaps = ownedSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    const sharedMaps = sharedSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // 5. Merge dei risultati senza duplicati usando Map
    const allMaps = [...ownedMaps, ...sharedMaps];
    const mergedMap = new Map(allMaps.map(map => [map.id, map]));

    // 6. Restituisci l'elenco unito
    const uniqueMaps = Array.from(mergedMap.values());

    return NextResponse.json(uniqueMaps);

  } catch (error) {
    console.error('Errore nel recupero delle mappe:', error);
    return NextResponse.json(
      { error: 'Errore interno del server' }, 
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (auth instanceof NextResponse) return auth;
    const { uid } = auth;

    // 3. Validazione input
    const { title, style, theme } = await request.json();
    const trimmedTitle = typeof title === 'string' ? title.trim() : '';
    if (!trimmedTitle) {
      return NextResponse.json(
        { error: 'Bad Request - title è obbligatorio' },
        { status: 400 }
      );
    }

    // 4. Creazione documento nel database
    const docRef = adminDb.collection('maps').doc();

    const createdAt = admin.firestore.Timestamp.now() as unknown as import('firebase/firestore').Timestamp;

    const newMap: LoveMap = {
      id: docRef.id,
      title: trimmedTitle,
      theme: theme || 'classic', // Imposta 'classic' come default "premium"
      style: style || 'standard',
      ownerId: uid,
      sharedWith: [],
      createdAt,
      joinCode: null,
    };

    await docRef.set(newMap);

    return NextResponse.json(newMap, { status: 201 });
  } catch (error) {
    console.error('Errore nella creazione della mappa:', error);
    return NextResponse.json(
      { error: 'Errore interno del server' },
      { status: 500 }
    );
  }
}

// DELETE /api/maps?mapId=...
// Elimina una mappa: solo il proprietario (ownerId === uid)
export async function DELETE(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (auth instanceof NextResponse) return auth;
    const { uid } = auth;

    // 3. Validazione input: mapId
    const { searchParams } = new URL(request.url);
    const mapId = searchParams.get('mapId');
    if (!mapId) {
      return NextResponse.json(
        { error: 'Bad Request - mapId è obbligatorio' },
        { status: 400 }
      );
    }

    // 4. Recupera la mappa e verifica proprietà
    const mapRef = adminDb.collection('maps').doc(mapId);
    const mapDoc = await mapRef.get();
    if (!mapDoc.exists) {
      return NextResponse.json(
        { error: 'Not Found - mappa inesistente' },
        { status: 404 }
      );
    }

    const mapData = mapDoc.data() as { ownerId?: string } | undefined;
    if (!mapData?.ownerId || mapData.ownerId !== uid) {
      return NextResponse.json(
        { error: 'Forbidden - non sei il proprietario della mappa' },
        { status: 403 }
      );
    }

    // 5. Cancella in cascata tutti i ricordi associati
    const memoriesQuery = adminDb.collection('memories').where('mapId', '==', mapId);
    const memoriesSnap = await memoriesQuery.get();
    if (!memoriesSnap.empty) {
      const batch = adminDb.batch();
      for (const doc of memoriesSnap.docs) {
        batch.delete(doc.ref);
      }
      await batch.commit();
    }

    // 6. Cancella la mappa
    await mapRef.delete();

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Errore nella cancellazione della mappa:', error);
    return NextResponse.json(
      { error: 'Errore interno del server' },
      { status: 500 }
    );
  }
}