import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import type { User } from "@/types/index";
import admin from "firebase-admin";
// Rimosso FieldValue: non usiamo più l'accettazione automatica degli inviti

export const runtime = "nodejs"; // Ensure Node.js runtime for firebase-admin

export async function POST(request: Request) {
  console.log("API /api/auth/register: Ricevuta richiesta POST."); // LOG 1

  try {
    const { email, password, displayName } = await request.json();

    if (!email || !password || typeof password !== "string" || password.length < 6) {
      console.warn("Validazione fallita: input non valido.");
      return NextResponse.json({ error: "Input non valido." }, { status: 400 });
    }

    if (!adminAuth || !adminDb) {
      console.error("Firebase Admin non inizializzato. Controlla le variabili d'ambiente.");
      return NextResponse.json({ error: "Configurazione server non valida." }, { status: 500 });
    }

    console.log(`API Register: Tentativo creazione utente ${email}...`); // LOG 2
    const userRecord = await adminAuth.createUser({
      email,
      password,
      displayName: displayName ?? null,
    });
    console.log(`API Register: Utente Auth creato ${userRecord.uid}`); // LOG 3

    type ClientTimestamp = import("firebase/firestore").Timestamp;

    const newUser: User = {
      uid: userRecord.uid,
      email: userRecord.email || email,
      displayName: userRecord.displayName ?? null,
      createdAt: admin.firestore.Timestamp.now() as unknown as ClientTimestamp,
    };

    await adminDb.collection("users").doc(newUser.uid).set(newUser);
    console.log(`API Register: Documento utente DB creato ${newUser.uid}`); // LOG 4

    // Pivot Fase 4 V2: rimosso il flusso di inviti via email e l'accettazione automatica

    return NextResponse.json(newUser, { status: 201 });
  } catch (error: any) {
    console.error("!!! ERRORE FATALE in /api/auth/register POST !!!", error);

    const errorMessage = error?.code === "auth/email-already-exists"
      ? "Questa email è già registrata."
      : "Errore interno del server.";
    const status = error?.code === "auth/email-already-exists" ? 409 : 500;

    return NextResponse.json({ error: errorMessage }, { status });
  }
}