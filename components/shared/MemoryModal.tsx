"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import * as Popover from "@radix-ui/react-popover";
import EmojiPicker from "emoji-picker-react";
import { useAuth } from "@/lib/hooks/useAuth";
import { toast } from "sonner";
import type { Memory } from "@/types";
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from "firebase/storage";

import { Sparkles, MapPin, Loader2, CheckCircle2 } from "lucide-react";

const formSchema = z.object({
  title: z.string().min(3, "Il titolo deve essere di almeno 3 caratteri."),
  description: z.string().optional(),
  date: z.string(),
  pin: z.string().optional(),
  imageFile: z.any().optional(),
});

type FormValues = z.infer<typeof formSchema>;

// Risposta strutturata dall'API AI
interface AiSuggestion {
  title: string;
  description: string;
  pin: string;
  placeName: string | null;
  location: { lat: number; lng: number; displayName: string } | null;
}

export interface MemoryModalProps {
  mapId: string;
  memory?: Memory | null;
  location?: { lat: number; lng: number } | null;
  onClose: () => void;
  onMemorySaved: (savedMemory: Memory) => void;
  // Callback opzionale per aggiornare la posizione nel parent (es. dopo geocoding AI)
  onLocationSuggested?: (location: { lat: number; lng: number }) => void;
}

export default function MemoryModal({
  mapId,
  memory,
  location,
  onClose,
  onMemorySaved,
  onLocationSuggested,
}: MemoryModalProps) {
  const { token, user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedPin, setSelectedPin] = useState<string>(memory?.pin || "❤️");

  // Stato AI
  const [aiInput, setAiInput] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<AiSuggestion | null>(null);
  const [aiLocationApplied, setAiLocationApplied] = useState(false);
  // Location override da AI (sostituisce quella cliccata sulla mappa se accettata)
  const [overrideLocation, setOverrideLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const defaultDate = (() => {
    try {
      const d = (memory as any)?.date;
      if (d?.toMillis) return new Date(d.toMillis()).toISOString().slice(0, 10);
      const seconds = d?.seconds ?? d?._seconds;
      if (typeof seconds === "number")
        return new Date(seconds * 1000).toISOString().slice(0, 10);
    } catch {}
    return new Date().toISOString().slice(0, 10);
  })();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: memory?.title || "",
      description: memory?.description || "",
      date: defaultDate,
      pin: memory?.pin || "❤️",
      imageFile: undefined,
    },
  });

  // Aggiorna i default quando cambia memory
  useEffect(() => {
    const nextDate = (() => {
      try {
        const d = (memory as any)?.date;
        if (d?.toMillis)
          return new Date(d.toMillis()).toISOString().slice(0, 10);
        const seconds = d?.seconds ?? d?._seconds;
        if (typeof seconds === "number")
          return new Date(seconds * 1000).toISOString().slice(0, 10);
      } catch {}
      return new Date().toISOString().slice(0, 10);
    })();

    form.reset({
      title: memory?.title || "",
      description: memory?.description || "",
      date: nextDate,
      pin: memory?.pin || "❤️",
    });
    setSelectedPin(memory?.pin || "❤️");
    // Reset stato AI alla riapertura del modal
    setAiInput("");
    setAiSuggestion(null);
    setAiLocationApplied(false);
    setOverrideLocation(null);
  }, [memory]);

  // Apri/chiudi automaticamente il modal
  useEffect(() => {
    setIsOpen(!!location || !!memory);
    if (!location && !memory) {
      // Reset AI state alla chiusura
      setAiInput("");
      setAiSuggestion(null);
      setAiLocationApplied(false);
      setOverrideLocation(null);
    }
  }, [location, memory]);

  // Chiama l'API AI e precompila il form
  const handleAiSuggest = async () => {
    if (!aiInput.trim() || !token) return;
    setIsAiLoading(true);
    setAiSuggestion(null);
    setAiLocationApplied(false);
    setOverrideLocation(null);

    try {
      const res = await fetch("/api/ai/suggest-memory", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ description: aiInput }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.error ?? "Errore nel servizio AI");
        return;
      }

      const suggestion: AiSuggestion = await res.json();
      setAiSuggestion(suggestion);

      // Precompila il form con i valori suggeriti
      form.setValue("title", suggestion.title, { shouldValidate: true });
      form.setValue("description", suggestion.description);
      form.setValue("pin", suggestion.pin);
      setSelectedPin(suggestion.pin);

      if (suggestion.location) {
        toast.success("Posizione trovata! Puoi applicarla con un clic.");
      } else {
        toast.success("Suggerimenti applicati. Controlla e modifica se vuoi.");
      }
    } catch {
      toast.error("Errore di rete durante la chiamata AI");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Applica la posizione geocodificata dall'AI
  const handleApplyAiLocation = () => {
    if (!aiSuggestion?.location) return;
    const { lat, lng } = aiSuggestion.location;
    setOverrideLocation({ lat, lng });
    setAiLocationApplied(true);
    // Notifica il parent (es. per centrare la mappa o aggiornare il marker temporaneo)
    onLocationSuggested?.({ lat, lng });
    toast.success("Posizione applicata!");
  };

  const onSubmit = async (values: FormValues) => {
    if (!token || !user) {
      toast.error("Devi essere autenticato per salvare un ricordo");
      return;
    }

    try {
      setIsLoading(true);

      // Priorità location: AI override > prop dal parent > location del memory in edit
      const resolvedLocation =
        overrideLocation
          ? { latitude: overrideLocation.lat, longitude: overrideLocation.lng }
          : memory?.location ||
            (location ? { latitude: location.lat, longitude: location.lng } : null);

      if (!resolvedLocation) {
        toast.error("Seleziona una posizione cliccando sulla mappa");
        setIsLoading(false);
        return;
      }

      let imageUrl: string | null = memory?.imageUrl || null;

      if (file) {
        try {
          const fileId = Date.now().toString();
          const storageRef = ref(
            getStorage(),
            `memories/${user.uid}/${fileId}_${file.name}`
          );
          const uploadTask = await uploadBytesResumable(storageRef, file);
          imageUrl = await getDownloadURL(uploadTask.ref);
        } catch (storageError) {
          console.error("Errore upload:", storageError);
          toast.error(
            "Errore nel caricamento dell'immagine (max 5MB, solo JPEG/PNG)."
          );
          setIsLoading(false);
          return;
        }
      }

      const body: any = {
        title: values.title,
        description: values.description ?? "",
        date: values.date,
        location: resolvedLocation,
        pin: values.pin,
        imageUrl,
      };

      let res: Response;
      if (memory && memory.id) {
        res = await fetch("/api/memories", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ memoryId: memory.id, ...body }),
        });
      } else {
        res = await fetch("/api/memories", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ mapId, ...body }),
        });
      }

      if (res.ok) {
        const saved = await res.json();
        onMemorySaved(saved);
        toast.success(memory ? "Ricordo aggiornato" : "Ricordo creato");
        onClose();
      } else if (res.status === 403) {
        toast.error("Non hai i permessi per questa azione");
      } else if (res.status === 404) {
        toast.error("Risorsa non trovata");
      } else if (res.status === 400) {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.error ?? "Input non valido");
      } else {
        toast.error(`Errore: ${res.status}`);
      }
    } catch (err) {
      console.error("Errore salvataggio ricordo:", err);
      toast.error("Errore di rete durante il salvataggio");
    } finally {
      setIsLoading(false);
    }
  };

  const isEdit = !!memory;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
          if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
          }
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Modifica il ricordo" : "Aggiungi un nuovo ricordo"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Modifica i dettagli di questo momento."
              : "Descrivi il momento o compila i campi manualmente."}
          </DialogDescription>
        </DialogHeader>

        {/* ===== SEZIONE AI (solo in creazione) ===== */}
        {!isEdit && (
          <>
            <div className="rounded-lg border border-dashed border-brand/40 bg-brand/5 p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-sm font-medium text-brand">
                <Sparkles className="w-4 h-4" />
                <span>Descrivi il momento all&apos;AI</span>
              </div>
              <textarea
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Es. Cena romantica alla Trattoria Sostanza di Firenze, luglio 2024. La migliore bistecca della mia vita."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                rows={3}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    handleAiSuggest();
                  }
                }}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="w-full border-brand/30 text-brand hover:bg-brand/10"
                onClick={handleAiSuggest}
                disabled={isAiLoading || !aiInput.trim()}
              >
                {isAiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Suggerisci con AI
                    <span className="ml-2 text-xs text-muted-foreground">
                      ⌘↵
                    </span>
                  </>
                )}
              </Button>

              {/* Banner posizione geocodificata */}
              {aiSuggestion?.location && (
                <div className="flex items-center justify-between rounded-md bg-background border px-3 py-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground min-w-0">
                    <MapPin className="w-4 h-4 shrink-0 text-brand" />
                    <span className="truncate">
                      {aiSuggestion.location.displayName}
                    </span>
                  </div>
                  {aiLocationApplied ? (
                    <div className="flex items-center gap-1 text-green-600 shrink-0 ml-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-xs font-medium">Applicata</span>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="shrink-0 ml-2 h-7 text-xs"
                      onClick={handleApplyAiLocation}
                    >
                      Usa posizione
                    </Button>
                  )}
                </div>
              )}
            </div>

            <Separator />
          </>
        )}

        {/* ===== FORM CAMPI ===== */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titolo</FormLabel>
                  <FormControl>
                    <Input placeholder="Es. Serata a Parigi" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Selettore Emoji Pin */}
            <FormField
              control={form.control}
              name="pin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icona Pin</FormLabel>
                  <Popover.Root>
                    <Popover.Trigger asChild>
                      <FormControl>
                        <Button variant="outline" className="w-full justify-start">
                          <span className="text-2xl mr-2">{selectedPin}</span>
                          <span>
                            {selectedPin === "❤️"
                              ? "Default"
                              : "Pin Selezionato"}
                          </span>
                        </Button>
                      </FormControl>
                    </Popover.Trigger>
                    <Popover.Content className="w-auto p-0 border-0">
                      <EmojiPicker
                        onEmojiClick={(emojiObject: any) => {
                          const emoji = emojiObject?.emoji ?? "❤️";
                          field.onChange(emoji);
                          setSelectedPin(emoji);
                        }}
                      />
                    </Popover.Content>
                  </Popover.Root>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrizione</FormLabel>
                  <FormControl>
                    <textarea
                      placeholder="Dettagli del ricordo..."
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Upload immagine */}
            <FormField
              control={form.control}
              name="imageFile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Immagine Ricordo (Opzionale)</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={(e) => {
                        const f = e.target.files?.[0] ?? null;
                        setFile(f);
                        if (previewUrl) URL.revokeObjectURL(previewUrl);
                        setPreviewUrl(f ? URL.createObjectURL(f) : null);
                      }}
                      className="file:text-primary file:font-semibold"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {previewUrl && (
              <div className="mt-2">
                <p className="text-sm font-medium mb-1">Anteprima:</p>
                <img
                  src={previewUrl}
                  alt="Anteprima"
                  className="rounded-md max-h-40 w-auto"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Annulla
              </Button>
              <Button type="submit" disabled={!token || isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvataggio...
                  </>
                ) : isEdit ? (
                  "Salva modifiche"
                ) : (
                  "Crea ricordo"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
