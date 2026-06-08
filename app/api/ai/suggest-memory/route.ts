import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import { rateLimit } from "@/lib/utils/rate-limit";

const SYSTEM_PROMPT = `Sei un assistente per un'app di mappe dei ricordi personali chiamata YourMap.
L'utente ti descriverà un momento speciale e tu devi rispondere ESCLUSIVAMENTE con un oggetto JSON valido, senza testo aggiuntivo, con questa struttura:
{
  "title": "titolo breve e poetico (max 50 caratteri)",
  "description": "descrizione in prima persona, tono caldo e personale (2-3 frasi)",
  "pin": "una singola emoji che rappresenta visivamente questo ricordo",
  "placeName": "nome del luogo specifico se menzionato (es. 'Ristorante Savini, Milano'), oppure null"
}
Rispondi SEMPRE in italiano. Sii creativo ma fedele a ciò che l'utente ha descritto.`;

// Geocodifica un nome di luogo via Mapbox Geocoding API (server-side)
async function geocodePlace(
  placeName: string,
  mapboxToken: string
): Promise<{ lat: number; lng: number; displayName: string } | null> {
  try {
    const encoded = encodeURIComponent(placeName);
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encoded}.json?access_token=${mapboxToken}&limit=1&language=it`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const feature = data?.features?.[0];
    if (!feature) return null;
    const [lng, lat] = feature.center;
    return { lat, lng, displayName: feature.place_name };
  } catch {
    return null;
  }
}

// POST /api/ai/suggest-memory
// Body: { description: string }
// Richiede: Authorization: Bearer <firebase-token>
export async function POST(request: Request) {
  try {
    // 0. Rate limiting — 10 requests/min per IP
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";
    const { allowed, remaining } = rateLimit(ip, 10);
    if (!allowed) {
      return NextResponse.json(
        { error: "Troppe richieste. Riprova tra un minuto." },
        {
          status: 429,
          headers: { "Retry-After": "60", "X-RateLimit-Remaining": "0" },
        }
      );
    }

    // 1. Autenticazione
    const authorization = request.headers.get("Authorization");
    const token = authorization?.split("Bearer ")[1];
    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized - Token mancante" },
        { status: 401 }
      );
    }
    try {
      await adminAuth.verifyIdToken(token);
    } catch {
      return NextResponse.json(
        { error: "Forbidden - Token non valido o scaduto" },
        { status: 403 }
      );
    }

    // 2. Validazione input
    const body = await request.json();
    const description =
      typeof body?.description === "string" ? body.description.trim() : "";
    if (!description || description.length < 5) {
      return NextResponse.json(
        { error: "Bad Request - descrizione troppo corta" },
        { status: 400 }
      );
    }

    // 3. Chiama Groq (Llama 3) con JSON mode
    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      return NextResponse.json(
        { error: "AI non configurata - GROQ_API_KEY mancante" },
        { status: 503 }
      );
    }

    const groqRes = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqApiKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: description },
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
          max_tokens: 512,
        }),
      }
    );

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      console.error("Groq API error:", errText);
      return NextResponse.json(
        { error: "Errore nel servizio AI" },
        { status: 502 }
      );
    }

    const groqData = await groqRes.json();
    const rawJson = groqData?.choices?.[0]?.message?.content ?? "{}";

    let suggestion: {
      title: string;
      description: string;
      pin: string;
      placeName?: string | null;
    };
    try {
      suggestion = JSON.parse(rawJson);
    } catch {
      return NextResponse.json(
        { error: "Risposta AI non valida" },
        { status: 502 }
      );
    }

    // 4. Geocodifica il luogo se presente
    let location: { lat: number; lng: number; displayName: string } | null =
      null;
    const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (suggestion.placeName && mapboxToken) {
      location = await geocodePlace(suggestion.placeName, mapboxToken);
    }

    // 5. Risposta finale
    return NextResponse.json(
      {
        title: suggestion.title ?? "",
        description: suggestion.description ?? "",
        pin: suggestion.pin ?? "📍",
        placeName: suggestion.placeName ?? null,
        location,
      },
      {
        status: 200,
        headers: { "X-RateLimit-Remaining": String(remaining) },
      }
    );
  } catch (error) {
    console.error("Errore in suggest-memory:", error);
    return NextResponse.json(
      { error: "Errore interno del server" },
      { status: 500 }
    );
  }
}
