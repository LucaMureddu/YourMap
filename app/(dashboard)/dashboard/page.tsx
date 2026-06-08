'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { LoveMap } from '@/types/index';
import { MapCard } from '@/components/shared/MapCard';
import { CreateMapModal } from '@/components/shared/CreateMapModal';
import { JoinMapModal } from '@/components/shared/JoinMapModal';
import { Button } from '@/components/ui/button';
import { UserNav } from '@/components/shared/UserNav';
import { Plus, Users, Map, Heart, Plane, Gem, ArrowRight } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function DashboardPage() {
  const { user, token, isLoading: isAuthLoading } = useAuth();
  const [ownedMaps, setOwnedMaps] = useState<LoveMap[]>([]);
  const [sharedMaps, setSharedMaps] = useState<LoveMap[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    const fetchMaps = async () => {
      try {
        setIsLoadingData(true);
        const res = await fetch('/api/maps', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data: LoveMap[] = await res.json();
          setOwnedMaps(data.filter((m) => m.ownerId === user!.uid));
          setSharedMaps(data.filter((m) => m.ownerId !== user!.uid));
        } else {
          setError('Errore nel caricamento');
        }
      } catch {
        setError('Errore di connessione.');
      } finally {
        setIsLoadingData(false);
      }
    };
    fetchMaps();
  }, [token]);

  const handleMapCreated = (newMap: LoveMap) => {
    if (!user) return;
    if (newMap.ownerId === user.uid) setOwnedMaps((p) => [newMap, ...p]);
    else setSharedMaps((p) => [newMap, ...p]);
  };

  if (isAuthLoading || isLoadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#4F7942] border-t-transparent animate-spin" />
          <p className="text-sm text-gray-400">Caricamento…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Accesso richiesto</h1>
          <a href="/login" className="bg-[#4F7942] text-white px-6 py-2 rounded-lg hover:bg-[#3d5e33]">Accedi</a>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <p className="text-4xl mb-4">⚠️</p>
          <p className="text-gray-600 mb-4">{error}</p>
          <button onClick={() => window.location.reload()} className="bg-[#4F7942] text-white px-6 py-2 rounded-lg">Riprova</button>
        </div>
      </div>
    );
  }

  const firstName = user.displayName?.split(' ')[0] ?? 'di nuovo';

  return (
    <div className="min-h-screen bg-white flex flex-col">

      {/* ── HEADER ── */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
        <div className="container flex h-16 items-center justify-between">
          <span className="text-2xl font-bold font-serif text-gray-900">YourMap</span>
          <UserNav />
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className="flex-1">

        {/* Greeting + azioni — banda verde tenue con dot grid */}
        <div className="relative overflow-hidden border-b border-gray-100"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(79,121,66,0.10) 0%, transparent 70%), #ffffff' }}
        >
          {/* dot grid */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)', backgroundSize: '24px 24px', opacity: 0.5 }}
          />
        <div className="relative container max-w-5xl mx-auto px-4 md:px-6 pt-10 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                Ciao, {firstName} 👋
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                {ownedMaps.length === 0
                  ? 'Crea la tua prima mappa per iniziare.'
                  : `${ownedMaps.length} mapp${ownedMaps.length === 1 ? 'a' : 'e'} create${sharedMaps.length > 0 ? ` · ${sharedMaps.length} condivise` : ''}`}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <JoinMapModal>
                <Button variant="outline" className="h-9 px-4 rounded-xl gap-1.5 text-sm">
                  <Users className="w-3.5 h-3.5" /> Unisciti
                </Button>
              </JoinMapModal>
              <CreateMapModal onMapCreated={handleMapCreated}>
                <Button className="bg-[#4F7942] text-white hover:bg-[#3d5e33] h-9 px-4 rounded-xl gap-1.5 text-sm shadow-sm">
                  <Plus className="w-3.5 h-3.5" /> Crea mappa
                </Button>
              </CreateMapModal>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="owned">
            <TabsList className="mb-6 bg-gray-100 rounded-xl p-1 h-auto gap-1 w-auto inline-flex">
              <TabsTrigger value="owned" className="rounded-lg text-sm data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm px-4 py-1.5 text-gray-500">
                Le mie
                <span className="ml-1.5 text-xs bg-gray-200 data-[state=active]:bg-gray-100 rounded-full px-1.5 py-0.5">{ownedMaps.length}</span>
              </TabsTrigger>
              <TabsTrigger value="shared" className="rounded-lg text-sm data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm px-4 py-1.5 text-gray-500">
                Condivise
                <span className="ml-1.5 text-xs bg-gray-200 data-[state=active]:bg-gray-100 rounded-full px-1.5 py-0.5">{sharedMaps.length}</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="owned">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {ownedMaps.map((map) => (
                  <MapCard key={map.id} map={map} onDeleted={(id) => setOwnedMaps((p) => p.filter((m) => m.id !== id))} />
                ))}
                <CreateMapModal onMapCreated={handleMapCreated}>
                  <button className="group flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-gray-200 hover:border-[#4F7942]/50 hover:bg-[#4F7942]/[0.03] transition-all duration-200 h-[154px] cursor-pointer w-full">
                    <div className="w-9 h-9 rounded-xl bg-gray-100 group-hover:bg-[#4F7942]/10 flex items-center justify-center transition-colors">
                      <Plus className="w-4 h-4 text-gray-400 group-hover:text-[#4F7942] transition-colors" />
                    </div>
                    <span className="text-sm text-gray-400 group-hover:text-[#4F7942] font-medium transition-colors">Nuova mappa</span>
                  </button>
                </CreateMapModal>
              </div>
            </TabsContent>

            <TabsContent value="shared">
              {sharedMaps.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sharedMaps.map((map) => <MapCard key={map.id} map={map} />)}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center py-16 border-2 border-dashed border-gray-100 rounded-2xl">
                  <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center mb-3">
                    <Map className="w-6 h-6 text-gray-200" />
                  </div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Nessuna mappa condivisa</p>
                  <p className="text-xs text-gray-400 mb-5 max-w-xs">Le mappe condivise con te da altri utenti appariranno qui.</p>
                  <JoinMapModal>
                    <Button variant="outline" size="sm" className="rounded-xl gap-1.5">
                      <Users className="w-3.5 h-3.5" /> Unisciti con un codice
                    </Button>
                  </JoinMapModal>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        </div>{/* fine banda greeting */}

        {/* ── SCOPRI I TEMI — sezione separata con sfondo diverso ── */}
        <div className="border-t border-gray-100 bg-gray-50">
          <div className="container max-w-5xl mx-auto px-4 md:px-6 py-10">
            <div className="flex items-baseline justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Scopri i temi</h2>
                <p className="text-sm text-gray-400 mt-0.5">Ogni mappa ha un'estetica e uno scopo unici.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { img: '/showcase-amore.png', icon: <Heart className="w-3.5 h-3.5" />, label: 'Amore', desc: 'Luoghi del cuore e ricordi di coppia.', pill: 'bg-rose-50 text-rose-600 border-rose-100' },
                { img: '/showcase-viaggi.png', icon: <Plane className="w-3.5 h-3.5" />, label: 'Viaggi', desc: 'Destinazioni visitate e prossimi mete.', pill: 'bg-sky-50 text-sky-600 border-sky-100' },
                { img: '/showcase-tesoro.png', icon: <Gem className="w-3.5 h-3.5" />, label: 'Tesoro', desc: 'Indizi e ricompense sparse per la città.', pill: 'bg-amber-50 text-amber-600 border-amber-100' },
              ].map(({ img, icon, label, desc, pill }) => (
                <CreateMapModal key={label} onMapCreated={handleMapCreated}>
                  <button className="group text-left w-full bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
                    <div className="h-28 overflow-hidden bg-gray-100">
                      <img src={img} alt={label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div>
                        <div className={`inline-flex items-center gap-1.5 text-xs font-medium border rounded-full px-2 py-0.5 mb-1.5 ${pill}`}>
                          {icon} {label}
                        </div>
                        <p className="text-xs text-gray-500 leading-snug">{desc}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-[#4F7942] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </button>
                </CreateMapModal>
              ))}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
