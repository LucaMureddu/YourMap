import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { verifyAuth } from "@/lib/utils/api-auth";
import { FieldValue } from "firebase-admin/firestore";

export const runtime = "nodejs";

// POST /api/maps/join
// Body: { joinCode: string }
export async function POST(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (auth instanceof NextResponse) return auth;
    const { uid } = auth;

    const body = await request.json().catch(() => null);
    const joinCode = (body && typeof body === "object" ? (body as any).joinCode : undefined) as string | undefined;
    if (!joinCode) {
      return NextResponse.json({ error: "Bad Request: joinCode is required" }, { status: 400 });
    }

    const snapshot = await adminDb.collection("maps").where("joinCode", "==", joinCode).limit(1).get();
    if (snapshot.empty) {
      return NextResponse.json({ error: "Codice non valido" }, { status: 404 });
    }

    const mapRef = snapshot.docs[0].ref;
    await mapRef.update({ sharedWith: FieldValue.arrayUnion(uid) });

    return NextResponse.json({ success: true, mapId: mapRef.id }, { status: 200 });
  } catch (err) {
    console.error("Unexpected error in POST /api/maps/join:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
