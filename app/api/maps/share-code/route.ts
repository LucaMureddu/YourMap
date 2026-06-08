import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { verifyAuth } from "@/lib/utils/api-auth";

export const runtime = "nodejs"; // Firebase Admin richiede Node.js

function generateJoinCode(): string {
  // Codice alfanumerico di 6 caratteri, maiuscolo, facile da condividere
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

// POST /api/maps/share-code
// Body: { mapId: string }
// AuthZ: solo owner può generare/leggere il codice della propria mappa
export async function POST(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (auth instanceof NextResponse) return auth;
    const { uid } = auth;

    // Input
    const body = await request.json().catch(() => null);
    const mapId = (body && typeof body === "object" ? (body as any).mapId : undefined) as string | undefined;
    if (!mapId) {
      return NextResponse.json({ error: "Bad Request: mapId is required" }, { status: 400 });
    }

    // 3) AuthZ & Lettura mappa
    const mapRef = adminDb.collection("maps").doc(mapId);
    const mapSnap = await mapRef.get();
    if (!mapSnap.exists) {
      return NextResponse.json({ error: "Not Found: map does not exist" }, { status: 404 });
    }
    const mapData = mapSnap.data() as { ownerId?: string; joinCode?: string } | undefined;
    if (!mapData || mapData.ownerId !== uid) {
      return NextResponse.json({ error: "Forbidden: only map owner can manage share code" }, { status: 403 });
    }

    // 4) Restituisci se esiste già
    if (mapData.joinCode && typeof mapData.joinCode === "string" && mapData.joinCode.length > 0) {
      return NextResponse.json({ code: mapData.joinCode }, { status: 200 });
    }

    // 5) Genera nuovo codice
    const newCode = generateJoinCode();

    // 6) Salva
    await mapRef.update({ joinCode: newCode });

    // 7) Response
    return NextResponse.json({ code: newCode }, { status: 201 });
  } catch (err) {
    console.error("Unexpected error in POST /api/maps/share-code:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}