import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Heart,
  Plane,
  Gem,
  Map,
  Sparkles,
  Users,
  MapPin,
  ImageIcon,
  Zap,
} from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex flex-col min-h-screen bg-white text-gray-900 overflow-x-hidden">

      {/* ═══════════════════════ HERO ═══════════════════════ */}
      <section className="relative flex items-end justify-center min-h-screen text-white pb-24 px-4">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/80 z-10" />
          <img src="/home-bg.jpg" alt="Mappa" className="object-cover w-full h-full" />
        </div>
        <div className="relative z-20 max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 text-sm font-medium bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>Suggerimenti AI inclusi</span>
          </div>
          <h1 className="font-serif text-5xl md:text-7xl font-bold leading-tight tracking-tight">
            Le tue storie,<br />
            <span className="text-[#7db869]">su una mappa.</span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-gray-200 max-w-xl mx-auto leading-relaxed">
            Segna i luoghi che contano, aggiungi foto e ricordi, e condividili con chi ami — in tempo reale.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button asChild size="lg" className="bg-[#4F7942] hover:bg-[#3d5e33] text-white px-8 h-12 text-base rounded-xl shadow-lg shadow-black/20">
              <Link href="/register">Inizia gratis <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/40 text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm h-12 text-base rounded-xl">
              <Link href="/login">Accedi</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ COME FUNZIONA — strip editoriali ═══════════════════════ */}
      <section className="overflow-hidden">

        {/* Step 01 */}
        <div className="relative min-h-[400px] bg-white border-b border-gray-100 flex items-center overflow-hidden">
          <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[22rem] font-black text-gray-50 leading-none select-none pointer-events-none pr-4">
            01
          </span>
          <div className="relative z-10 max-w-6xl mx-auto w-full px-8 md:px-16 py-16 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 max-w-md">
              <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-500 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide mb-5">
                <Map className="w-3.5 h-3.5" /> Passo uno
              </div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 leading-tight">
                Crea la tua mappa
              </h2>
              <p className="text-gray-500 text-lg leading-relaxed">
                Scegli un tema — Amore, Viaggi, Tesoro o Standard — e personalizzalo. Pronto in 30 secondi.
              </p>
            </div>
            <div className="hidden md:flex shrink-0 items-center justify-center w-72 h-56 rounded-3xl bg-gradient-to-br from-rose-50 to-rose-100 border border-rose-100">
              <Map className="w-20 h-20 text-rose-200" strokeWidth={1.5} />
            </div>
          </div>
        </div>

        {/* Step 02 */}
        <div className="relative min-h-[400px] bg-gray-950 text-white border-b border-gray-800 flex items-center overflow-hidden">
          <span className="absolute left-0 top-1/2 -translate-y-1/2 text-[22rem] font-black text-white/[0.03] leading-none select-none pointer-events-none pl-4">
            02
          </span>
          <div className="relative z-10 max-w-6xl mx-auto w-full px-8 md:px-16 py-16 flex flex-col md:flex-row-reverse items-center gap-12">
            <div className="flex-1 max-w-md">
              <div className="inline-flex items-center gap-2 bg-white/10 text-white/60 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide mb-5">
                <MapPin className="w-3.5 h-3.5" /> Passo due
              </div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 leading-tight">
                Aggiungi i ricordi
              </h2>
              <p className="text-white/50 text-lg leading-relaxed">
                Tocca la mappa per piazzare un pin. Descrivi il momento o lascia che l'AI suggerisca titolo, emoji e posizione.
              </p>
            </div>
            <div className="hidden md:flex shrink-0 items-center justify-center w-72 h-56 rounded-3xl bg-white/[0.04] border border-white/10">
              {/* Finto prompt AI */}
              <div className="w-52 space-y-2 p-4">
                <div className="text-white/30 text-[10px] font-medium uppercase tracking-wider mb-3">AI suggerisce</div>
                <div className="bg-white/10 rounded-xl px-3 py-2 text-white/70 text-xs">🌅 Tramonto a Bari</div>
                <div className="bg-white/5 rounded-xl px-3 py-2 text-white/40 text-xs">📍 Bari, Puglia</div>
                <div className="bg-white/5 rounded-xl px-3 py-2 text-white/40 text-xs">✍️ "Sera d'amore…"</div>
              </div>
            </div>
          </div>
        </div>

        {/* Step 03 */}
        <div className="relative min-h-[400px] bg-[#4F7942] text-white flex items-center overflow-hidden">
          <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[22rem] font-black text-white/[0.06] leading-none select-none pointer-events-none pr-4">
            03
          </span>
          <div className="relative z-10 max-w-6xl mx-auto w-full px-8 md:px-16 py-16 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 max-w-md">
              <div className="inline-flex items-center gap-2 bg-white/15 text-white/70 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide mb-5">
                <Users className="w-3.5 h-3.5" /> Passo tre
              </div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 leading-tight">
                Condividi e vivi
              </h2>
              <p className="text-white/70 text-lg leading-relaxed">
                Invita il tuo partner con un codice di 6 caratteri. I ricordi appaiono sulla mappa in tempo reale.
              </p>
            </div>
            <div className="hidden md:flex shrink-0 items-center justify-center w-72 h-56 rounded-3xl bg-white/10 border border-white/20">
              {/* Finto codice invito */}
              <div className="text-center">
                <p className="text-white/40 text-xs uppercase tracking-widest mb-3">Codice invito</p>
                <div className="flex gap-2">
                  {["A","M","0","R","3","X"].map((c) => (
                    <div key={c} className="w-9 h-11 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-white font-bold text-lg">
                      {c}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ FEATURES BENTO ═══════════════════════ */}
      <section className="py-24 bg-[#f7f7f5]">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#4F7942] mb-3">Funzionalità</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Tutto quello che conta</h2>
          </div>

          {/* Bento grid */}
          <div className="grid grid-cols-1 md:grid-cols-6 md:grid-rows-[220px_220px] gap-4">

            {/* AI — grande, 4 colonne, 2 righe */}
            <div className="md:col-span-4 md:row-span-2 bg-gradient-to-br from-violet-950 via-indigo-900 to-purple-950 rounded-3xl p-8 text-white flex flex-col justify-between overflow-hidden relative min-h-[300px]">
              <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />
              <div className="absolute right-0 top-0 w-40 h-40 rounded-full bg-indigo-400/10 blur-2xl pointer-events-none" />
              <div className="relative">
                <div className="inline-flex items-center gap-2 bg-violet-400/20 text-violet-200 rounded-full px-3 py-1 text-sm font-medium mb-5">
                  <Sparkles className="w-3.5 h-3.5" /> Intelligenza Artificiale
                </div>
                <h3 className="text-3xl font-bold mb-3">Suggerimenti AI</h3>
                <p className="text-violet-200/70 leading-relaxed max-w-sm">
                  Descrivi un momento in italiano: l'AI genera titolo, descrizione, emoji del pin e geocodifica la posizione sulla mappa.
                </p>
              </div>
              {/* Finto output AI */}
              <div className="relative mt-6 bg-white/[0.07] border border-white/10 rounded-2xl p-4 space-y-2">
                <p className="text-white/30 text-xs uppercase tracking-widest mb-3">Esempio</p>
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-violet-400/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5 text-violet-300" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-white/80 text-sm font-medium">🌅 Tramonto sul lungomare</p>
                    <p className="text-white/40 text-xs">📍 Bari, Puglia · luglio</p>
                    <p className="text-white/50 text-xs leading-relaxed">"Quella sera la luce dorava tutto il mare…"</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Real-time — 2 colonne, 1 riga */}
            <div className="md:col-span-2 bg-gray-900 rounded-3xl p-6 text-white flex flex-col justify-between overflow-hidden relative">
              <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-amber-400/10 blur-xl pointer-events-none" />
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/20 flex items-center justify-center mb-4">
                  <Zap className="w-5 h-5 text-amber-400" />
                </div>
                <h3 className="text-lg font-bold mb-1.5">Tempo reale</h3>
                <p className="text-gray-400 text-sm leading-relaxed">La mappa si aggiorna live appena il partner aggiunge un ricordo.</p>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-400 text-xs font-medium">2 utenti connessi ora</span>
              </div>
            </div>

            {/* Foto — 2 colonne, 1 riga */}
            <div className="md:col-span-2 bg-sky-50 border border-sky-100 rounded-3xl p-6 flex flex-col justify-between">
              <div className="w-10 h-10 rounded-xl bg-sky-100 border border-sky-200 flex items-center justify-center mb-4">
                <ImageIcon className="w-5 h-5 text-sky-500" />
              </div>
              <div>
                <h3 className="font-bold mb-1.5">Foto per ogni pin</h3>
                <p className="text-gray-500 text-sm leading-relaxed">Carica un'immagine e compare nel popup del ricordo sulla mappa.</p>
              </div>
            </div>

          </div>

          {/* Seconda riga bento — 3 cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">

            {/* Pin emoji */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex gap-2 text-2xl mb-4">
                <span>🌊</span><span>🏔️</span><span>❤️</span><span>🎭</span>
              </div>
              <div>
                <h3 className="font-bold mb-1.5">Pin emoji personalizzati</h3>
                <p className="text-gray-500 text-sm leading-relaxed">Ogni ricordo ha il suo emoji come pin. Lo scegli tu o lo suggerisce l'AI.</p>
              </div>
            </div>

            {/* Codice invito */}
            <div className="bg-[#4F7942] rounded-3xl p-6 text-white flex flex-col justify-between">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center mb-4">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold mb-1.5">Collaborazione con codice</h3>
                <p className="text-green-100/70 text-sm leading-relaxed">Invita un partner con 6 caratteri. Niente email, niente complicazioni.</p>
              </div>
            </div>

            {/* Stili mappa */}
            <div className="bg-gray-900 rounded-3xl p-6 text-white flex flex-col justify-between">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-4">
                <Map className="w-5 h-5 text-white/70" />
              </div>
              <div>
                <h3 className="font-bold mb-1.5">6 stili mappa</h3>
                <p className="text-gray-400 text-sm leading-relaxed">Temi esclusivi o classici Mapbox: stradale, satellitare, notturno.</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════════════════════ TEMI ═══════════════════════ */}
      <section className="py-24 bg-white">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#4F7942] mb-3">Temi</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Scegli il tuo stile</h2>
            <p className="mt-3 text-gray-500 max-w-xl mx-auto">
              Ogni tema ha un'estetica dedicata. Puoi cambiarlo in qualsiasi momento.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: <Heart className="w-4 h-4" />, color: "rose", label: "Amore", tagline: "Per la vostra storia", desc: "Luoghi del cuore, anniversari, foto di coppia. Un diario geografico di chi siete insieme.", img: "/showcase-amore.png" },
              { icon: <Plane className="w-4 h-4" />, color: "sky", label: "Viaggi", tagline: "Ogni destinazione conta", desc: "Segna le mete visitate, pianifica le prossime e racconta ogni viaggio con foto e note.", img: "/showcase-viaggi.png" },
              { icon: <Gem className="w-4 h-4" />, color: "amber", label: "Tesoro", tagline: "Un gioco su mappa", desc: "Nascondi indizi, obiettivi segreti e ricompense sparse per la città.", img: "/showcase-tesoro.png" },
              { icon: <Map className="w-4 h-4" />, color: "gray", label: "Standard", tagline: "Versatile e pulito", desc: "Nessun tema specifico. Perfetto per progetti personali, professionali o qualsiasi idea libera.", img: null },
            ].map(({ icon, color, label, tagline, desc, img }) => {
              const badge: Record<string, string> = {
                rose: "text-rose-600 bg-rose-50 border-rose-100",
                sky: "text-sky-600 bg-sky-50 border-sky-100",
                amber: "text-amber-600 bg-amber-50 border-amber-100",
                gray: "text-gray-600 bg-gray-50 border-gray-200",
              };
              return (
                <div key={label} className="group flex flex-col rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                  <div className="relative h-36 bg-gray-100 overflow-hidden">
                    {img ? (
                      <img src={img} alt={`Tema ${label}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-200">
                        <Map className="w-12 h-12" />
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <div className={`inline-flex self-start items-center gap-1.5 text-xs font-medium border rounded-full px-2.5 py-1 mb-3 ${badge[color]}`}>
                      {icon} {label}
                    </div>
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">{tagline}</p>
                    <p className="text-sm text-gray-600 leading-relaxed flex-1">{desc}</p>
                    <Link href="/register" className="mt-4 text-sm font-semibold text-[#4F7942] hover:text-[#3d5e33] inline-flex items-center gap-1 group/link">
                      Inizia con questo tema
                      <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ CTA FINALE ═══════════════════════ */}
      <section className="py-16 bg-white">
        <div className="container mx-auto max-w-5xl px-6">
          <div className="relative bg-[#4F7942] rounded-3xl px-8 md:px-16 py-16 text-center text-white overflow-hidden">
            {/* dot grid texture */}
            <div
              className="absolute inset-0 opacity-[0.07] pointer-events-none"
              style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "28px 28px" }}
            />
            {/* glow accents */}
            <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
                Inizia a mappare i tuoi ricordi
              </h2>
              <p className="text-green-100/80 text-lg mb-10">
                Gratuito, senza carte di credito. Pronto in 30 secondi.
              </p>
              <Button asChild size="lg" className="bg-white text-[#4F7942] hover:bg-green-50 h-12 px-8 text-base rounded-xl font-semibold shadow-lg">
                <Link href="/register">Crea il tuo account <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}
