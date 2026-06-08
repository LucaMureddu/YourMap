"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Map, { ViewStateChangeEvent, Marker, Popup, MapRef } from "react-map-gl/mapbox";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useAuth } from "@/lib/hooks/useAuth";
import type { Memory, LoveMap } from "@/types";
import MemoryModal from "@/components/shared/MemoryModal";
import { Button } from "@/components/ui/button";
import ShareCodeModal from "@/components/shared/ShareCodeModal";
import { toast } from "sonner";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerClose,
  DrawerFooter,
  DrawerDescription,
} from "@/components/ui/drawer";
import MemoryListItem from "@/components/shared/MemoryListItem";
import { ChevronLeft, UserPlus, Menu, PanelLeftClose, PanelLeftOpen, X, Maximize2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function MapPage() {
  const { mapId } = useParams<{ mapId: string }>();
  const router = useRouter();
  const { token, user } = useAuth();
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  // Stili mappa "premium" forniti dal CEO + fallback
  const mapStyles = [
    { name: 'Tema Amore', url: 'mapbox://styles/lucamuro/cmhmpat1p00as01sh3r0jaynx' },
    { name: 'Tema Viaggi', url: 'mapbox://styles/lucamuro/cmhnc0wm4007w01pa9o795rpf' },
    { name: 'Tema Tesoro', url: 'mapbox://styles/lucamuro/cmhmnd4ts003i01qu6xdd7emg' },
    { name: 'Standard: Strade', url: 'mapbox://styles/mapbox/streets-v12' },
    { name: 'Standard: Satellitare', url: 'mapbox://styles/mapbox/satellite-v9' },
    { name: 'Standard: Notturno', url: 'mapbox://styles/mapbox/dark-v11' },
  ];

  const [viewState, setViewState] = useState({
    longitude: 2.337, // Esempio: Parigi
    latitude: 48.86,
    zoom: 12,
  });

  // Stato selezione stile mappa
  const [mapStyle, setMapStyle] = useState<string>(mapStyles[0].url);
  const [mapData, setMapData] = useState<LoveMap | null>(null);

  // Stato visibilità sidebar (desktop)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  // Stato apertura Drawer mobile
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Ref mappa per "fly-to"
  const mapRef = useRef<MapRef | null>(null);

  const [memories, setMemories] = useState<Memory[]>([]);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);
  const [newMemoryLocation, setNewMemoryLocation] = useState<{ lat: number; lng: number } | null>(null);

  const getLng = (m: Memory) => (m as any).location?._longitude ?? (m as any).location?.longitude ?? 0;
  const getLat = (m: Memory) => (m as any).location?._latitude ?? (m as any).location?.latitude ?? 0;

  const fitAll = useCallback((mems: Memory[] = memories) => {
    if (mems.length === 0) return;
    const refAny = mapRef.current as any;
    if (!refAny) return;
    const lngs = mems.map(getLng);
    const lats = mems.map(getLat);
    if (mems.length === 1) {
      const opts = { center: [lngs[0], lats[0]], zoom: 13, duration: 1200, essential: true };
      if (refAny?.flyTo) refAny.flyTo(opts);
      else refAny?.getMap?.()?.flyTo(opts);
    } else {
      const bounds: [[number, number], [number, number]] = [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ];
      const opts = { padding: { top: 80, bottom: 80, left: 80, right: 80 }, duration: 1200, essential: true };
      if (refAny?.fitBounds) refAny.fitBounds(bounds, opts);
      else refAny?.getMap?.()?.fitBounds(bounds, opts);
    }
  }, [memories]);

  const handleMemorySelect = (memory: Memory) => {
    const center = [getLng(memory), getLat(memory)];
    // Prova a usare flyTo direttamente, altrimenti getMap().flyTo
    const refAny = mapRef.current as any;
    if (refAny?.flyTo) {
      refAny.flyTo({ center, zoom: 14, duration: 2000, essential: true });
    } else {
      refAny?.getMap?.()?.flyTo({ center, zoom: 14, duration: 2000, essential: true });
    }
    setSelectedMemory(memory);
  };

  // Forza il resize della mappa alla fine dell'animazione di apertura/chiusura sidebar
  useEffect(() => {
    const timer = setTimeout(() => {
      const refAny = mapRef.current as any;
      if (refAny?.resize) {
        refAny.resize();
      } else {
        refAny?.getMap?.()?.resize();
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [isSidebarOpen]);

  // 1. Fetch map metadata + verifica accesso via API
  useEffect(() => {
    if (!token || !mapId) return;
    const fetchMapData = async () => {
      try {
        const res = await fetch(`/api/memories?mapId=${mapId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const { map } = await res.json();
          setMapData(map as LoveMap);
        } else if (res.status === 403 || res.status === 404) {
          router.push("/dashboard");
        } else {
          console.error("Errore nel recupero della mappa:", res.status);
        }
      } catch (err) {
        console.error("Errore di rete:", err);
      }
    };
    fetchMapData();
  }, [token, mapId, router]);

  // 2. Real-time sync: onSnapshot sulla collection memories
  const [hasAutocentered, setHasAutocentered] = useState(false);
  useEffect(() => {
    if (!mapId || !mapData) return; // aspetta che l'accesso sia verificato
    const sortByDate = (mems: Memory[]) =>
      [...mems].sort((a, b) => {
        const getMs = (m: Memory) => {
          const d = (m as any).date;
          if (d?.toMillis) return d.toMillis();
          const s = d?.seconds ?? d?._seconds;
          return typeof s === 'number' ? s * 1000 : 0;
        };
        return getMs(b) - getMs(a);
      });

    const q = query(collection(db, 'memories'), where('mapId', '==', mapId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const updated = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Memory[];
      setMemories(sortByDate(updated));
    }, (err) => {
      console.error('Errore onSnapshot ricordi:', err);
    });
    return () => unsubscribe();
  }, [mapId, mapData]);

  // 3. Auto-center al primo caricamento
  useEffect(() => {
    if (hasAutocentered || memories.length === 0) return;
    fitAll(memories);
    setHasAutocentered(true);
  }, [memories, hasAutocentered, fitAll]);

  // Imposta lo stile della mappa in base al tema caricato
  useEffect(() => {
    if (mapData?.theme) {
      let defaultStyleUrl = mapStyles[0].url; // Amore (default)
      if (mapData.theme === 'travel') defaultStyleUrl = mapStyles[1].url; // Viaggi
      if (mapData.theme === 'treasure') defaultStyleUrl = mapStyles[2].url; // Tesoro
      if (mapData.theme === 'standard') defaultStyleUrl = mapStyles[3].url; // Standard (Strade)
      setMapStyle(defaultStyleUrl);
    }
  }, [mapData]);

  if (!mapboxToken) {
    return <div className="p-4">Errore: Token Mapbox non configurato.</div>;
  }

  const themeClass = mapData?.theme === 'travel' ? 'theme-travel' :
                     mapData?.theme === 'treasure' ? 'theme-treasure' : '';

  // Applica la classe tema anche al <body> per supportare i portali (es. Select/Drawer/Popover)
  useEffect(() => {
    const body = typeof document !== 'undefined' ? document.body : null;
    if (!body) return;
    // Rimuovi sempre le classi tema precedenti
    body.classList.remove('theme-travel', 'theme-treasure');
    const cls = mapData?.theme === 'travel' ? 'theme-travel' : (mapData?.theme === 'treasure' ? 'theme-treasure' : '');
    if (cls) body.classList.add(cls);
    return () => {
      body.classList.remove('theme-travel', 'theme-treasure');
    };
  }, [mapData?.theme]);

  return (
    <main className={`h-screen w-screen flex ${themeClass}`}>
      {/* Sidebar desktop collassabile */}
      <aside
        className={`hidden md:block border-r bg-background h-full overflow-y-auto transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-96 p-4' : 'w-0 p-0'}`}
      >
        <div className="overflow-hidden">
          <div className="p-0 md:p-0">
            <h2 className="text-lg font-semibold">Ricordi</h2>
          </div>
          <div className="px-2 pb-4 space-y-1">
            {memories.length === 0 && (
              <div className="text-sm text-muted-foreground px-2">Nessun ricordo presente.</div>
            )}
            {memories.map((memory) => (
              <MemoryListItem
                key={memory.id}
                memory={memory}
                onClick={() => handleMemorySelect(memory)}
                isSelected={selectedMemory?.id === memory.id}
              />
            ))}
          </div>
        </div>
      </aside>

      {/* Contenitore Mappa */}
      <section className="flex-1 relative">
        {/* --- NUOVO PULSANTE TOGGLE SIDEBAR (Solo Desktop) --- */}
        <Button
          variant="outline"
          size="icon"
          className="absolute top-1/2 -translate-y-1/2 left-2 z-10 hidden md:flex bg-white/90 backdrop-blur-sm hover:bg-white"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          {isSidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
          <span className="sr-only">Nascondi/Mostra sidebar</span>
        </Button>
        {/* === OVERLAY CONTROLLI "PREMIUM" === */}
        <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between md:justify-start gap-2">
          {/* Controlli Sinistra (Sempre visibili) */}
          <div className="flex items-center gap-2">
            {/* --- NUOVO PULSANTE "INDIETRO" --- */}
            <Button asChild variant="outline" size="icon" className="shadow-md bg-white/90 backdrop-blur-sm hover:bg-white">
              <Link href="/dashboard">
                <ChevronLeft className="w-4 h-4" />
                <span className="sr-only">Torna alla Dashboard</span>
              </Link>
            </Button>

            {/* --- Pulsante Menu (Solo Mobile) --- */}
            {/* Aumentiamo il tempo di lock dopo scroll e alziamo la soglia di chiusura per evitare chiusure accidentali, senza limitare lo scroll contenuto */}
            <Drawer
              open={isDrawerOpen}
              onOpenChange={setIsDrawerOpen}
              scrollLockTimeout={800}
              closeThreshold={0.6}
            >
              <DrawerTrigger asChild className="md:hidden">
                <Button variant="outline" size="icon" className="shadow-md bg-white/90 backdrop-blur-sm hover:bg-white">
                  <Menu className="w-4 h-4" />
                  <span className="sr-only">Menu Ricordi</span>
                </Button>
              </DrawerTrigger>
              <DrawerContent>
                <div className="mx-auto w-full max-w-sm">
                  <DrawerHeader>
                    <DrawerTitle>Menu Mappa</DrawerTitle>
                    <DrawerDescription>Gestisci la tua mappa e i tuoi ricordi.</DrawerDescription>
                  </DrawerHeader>

                  {/* --- NUOVA SEZIONE CONTROLLI MOBILE --- */}
                  <div className="p-4 flex flex-col gap-4">
                    {/* 1. Condividi codice (Join Code) */}
                    <ShareCodeModal mapId={String(mapId)}>
                      <Button variant="default">
                        <UserPlus className="w-4 h-4 mr-2" />
                        Invita Partner
                      </Button>
                    </ShareCodeModal>

                    {/* 2. Fit all */}
                    <Button
                      variant="outline"
                      onClick={() => { fitAll(); setIsDrawerOpen(false); }}
                      disabled={memories.length === 0}
                    >
                      <Maximize2 className="w-4 h-4 mr-2" />
                      Centra tutti i pin
                    </Button>

                    {/* 3. Stile Mappa */}
                    <Select value={mapStyle} onValueChange={setMapStyle}>
                      <SelectTrigger>
                        <SelectValue placeholder="Stile Mappa" />
                      </SelectTrigger>
                      <SelectContent>
                        {mapStyles.map((style) => (
                          <SelectItem key={style.name} value={style.url}>
                            {style.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator className="my-2" />

                  {/* Elenco Ricordi: area esplicitamente scrollabile e non-drag */}
                  <div
                    className="p-4 overflow-y-auto touch-pan-y overscroll-y-contain max-h-[65vh] sm:max-h-[70vh]"
                    data-vaul-no-drag
                    style={{ WebkitOverflowScrolling: 'touch' }}
                  >
                    <h3 className="font-semibold mb-2">Ricordi</h3>
                    {memories.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        {memories.map((memory) => (
                          <MemoryListItem
                            key={memory.id}
                            memory={memory}
                            onClick={() => {
                              handleMemorySelect(memory);
                              setIsDrawerOpen(false);
                            }}
                            isSelected={selectedMemory?.id === memory.id}
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Nessun ricordo presente.</p>
                    )}
                  </div>

                  <DrawerFooter>
                    <DrawerClose asChild>
                      <Button variant="outline">Chiudi</Button>
                    </DrawerClose>
                  </DrawerFooter>
                </div>
              </DrawerContent>
            </Drawer>
          </div>

          {/* Controlli Desktop (Nascosti su mobile) */}
          <div className="hidden md:flex items-center gap-2 rounded-md bg-white/90 p-2 shadow-md backdrop-blur-sm">
            <ShareCodeModal mapId={String(mapId)}>
              <Button variant="default" size="sm">
                <UserPlus className="w-4 h-4 mr-2" />
                Invita Partner
              </Button>
            </ShareCodeModal>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fitAll()}
              disabled={memories.length === 0}
              title="Centra su tutti i ricordi"
            >
              <Maximize2 className="w-4 h-4 mr-2" />
              Fit all
            </Button>
            <Select value={mapStyle} onValueChange={setMapStyle}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Stile Mappa" />
              </SelectTrigger>
              <SelectContent>
                {mapStyles.map((style) => (
                  <SelectItem key={style.name} value={style.url}>
                    {style.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

      {/* UX premium: click-to-add, nessun pulsante Crea Ricordo */}

      <Map
        ref={mapRef}
        {...viewState}
        mapboxAccessToken={mapboxToken}
        onMove={(evt: ViewStateChangeEvent) => setViewState(evt.viewState)}
        onClick={(evt: any) => {
          // Evita di creare un nuovo pin se si clicca su un marker esistente
          const targetClass = evt?.originalEvent?.target?.className ?? "";
          if (typeof targetClass === "string" && targetClass.includes("mapboxgl-marker")) {
            return;
          }
          if (!token) {
            toast.error("Devi essere autenticato");
            return;
          }
          // Apri il modal con la location cliccata
          const lngLat = evt?.lngLat;
          if (lngLat?.lng != null && lngLat?.lat != null) {
            setEditingMemory(null);
            setNewMemoryLocation({ lat: lngLat.lat, lng: lngLat.lng });
          }
        }}
        mapStyle={mapStyle}
        style={{ width: "100%", height: "100%" }}
      >
        {memories.map((memory) => (
          <Marker
            key={memory.id}
            longitude={(memory as any).location?._longitude ?? memory.location.longitude}
            latitude={(memory as any).location?._latitude ?? memory.location.latitude}
            anchor="bottom"
            onClick={(e: any) => {
              e.originalEvent?.stopPropagation?.();
              setSelectedMemory(memory);
            }}
          >
            <div className="text-2xl cursor-pointer motion-safe:hover:scale-125 transition-transform duration-150 ease-out">
              {memory.pin || "❤️"}
            </div>
          </Marker>
        ))}

        {selectedMemory && (
          <Popup
            anchor="top"
            longitude={(selectedMemory as any).location?._longitude ?? selectedMemory.location.longitude}
            latitude={(selectedMemory as any).location?._latitude ?? selectedMemory.location.latitude}
            onClose={() => setSelectedMemory(null)}
            closeOnClick={false}
            closeButton={false}
            className="font-sans"
          >
            <div className="p-2 relative">
              {/* Pulsante chiusura più grande e touch-friendly */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8 text-muted-foreground hover:text-foreground"
                onClick={() => setSelectedMemory(null)}
                aria-label="Chiudi"
              >
                <X className="h-4 w-4" />
              </Button>
              <h3 className="font-bold text-md flex items-center">
                <span className="text-xl mr-2">{selectedMemory.pin || '❤️'}</span>
                {selectedMemory.title}
              </h3>
              {selectedMemory.imageUrl ? (
                <img
                  src={selectedMemory.imageUrl}
                  alt={selectedMemory.title}
                  className="mt-2 w-56 h-36 object-cover rounded-md border"
                />
              ) : null}
              <p className="text-sm">{selectedMemory.description}</p>
              {/* Azioni Premium: Modifica/Elimina, solo autore */}
              {selectedMemory && user?.uid === selectedMemory.userId && (
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setNewMemoryLocation(null);
                      setEditingMemory(selectedMemory);
                    }}
                  >
                    Modifica
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={async () => {
                      if (!token) {
                        toast.error("Devi essere autenticato");
                        return;
                      }
                      try {
                        const res = await fetch(`/api/memories?memoryId=${selectedMemory.id}`, {
                          method: "DELETE",
                          headers: {
                            Authorization: `Bearer ${token}`,
                          },
                        });
                        if (res.ok) {
                          setSelectedMemory(null);
                          setMemories((current) => current.filter((m) => m.id !== selectedMemory.id));
                          toast.success("Ricordo eliminato");
                        } else if (res.status === 403) {
                          toast.error("Non hai i permessi per eliminare questo ricordo");
                        } else if (res.status === 404) {
                          toast.error("Ricordo non trovato");
                        } else {
                          toast.error(`Errore: ${res.status}`);
                        }
                      } catch (err) {
                        console.error("Errore eliminazione ricordo:", err);
                        toast.error("Errore di rete");
                      }
                    }}
                  >
                    Elimina
                  </Button>
                </div>
              )}
            </div>
          </Popup>
        )}
      </Map>

      </section>

      {/* Modal Crea/Modifica Ricordo */}
      <MemoryModal
        mapId={String(mapId)}
        memory={editingMemory}
        location={newMemoryLocation}
        onClose={() => {
          setEditingMemory(null);
          setNewMemoryLocation(null);
        }}
        onMemorySaved={(_saved) => {
          // onSnapshot aggiorna automaticamente la lista
          setEditingMemory(null);
          setNewMemoryLocation(null);
          setSelectedMemory(null);
        }}
        onLocationSuggested={(loc) => {
          // Centra la mappa sulla posizione geocodificata dall'AI
          const refAny = mapRef.current as any;
          if (refAny?.flyTo) {
            refAny.flyTo({ center: [loc.lng, loc.lat], zoom: 14, duration: 1500, essential: true });
          } else {
            refAny?.getMap?.()?.flyTo({ center: [loc.lng, loc.lat], zoom: 14, duration: 1500, essential: true });
          }
          // Imposta anche la newMemoryLocation con le coordinate AI
          setNewMemoryLocation({ lat: loc.lat, lng: loc.lng });
        }}
      />
    </main>
  );
}