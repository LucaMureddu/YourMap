"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/lib/hooks/useAuth";
import type { LoveMap } from "@/types/index";
import { toast } from "sonner";

const formSchema = z.object({
  title: z.string().min(3, "Il titolo deve essere di almeno 3 caratteri."),
  theme: z.string().optional(), // Tema mappa (classic default)
});

type FormValues = z.infer<typeof formSchema>;

type ThemeValue = "classic" | "travel" | "treasure" | "standard";

interface CreateMapModalProps {
  onMapCreated: (newMap: LoveMap) => void;
  children: React.ReactNode;
  initialTheme?: ThemeValue; // consente la pre-selezione del tema dal trigger
}

export function CreateMapModal({ onMapCreated, children, initialTheme }: CreateMapModalProps) {
  const { token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", theme: initialTheme || "classic" },
  });

  const onSubmit = async (values: FormValues) => {
    if (!token) {
      toast.error("Devi effettuare l'accesso per creare una mappa.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/maps", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      if (res.ok) {
        const newMap: LoveMap = await res.json();
        onMapCreated(newMap);
        toast.success("Mappa creata con successo!");
        setIsOpen(false);
        form.reset();
      } else {
        const error = await res.json().catch(() => ({ error: "Errore" }));
        toast.error(error?.error || "Errore nella creazione. Riprova.");
      }
    } catch (err) {
      console.error("Errore nella creazione della mappa:", err);
      toast.error("Errore di connessione. Riprova più tardi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crea una nuova mappa</DialogTitle>
          <DialogDescription>
            Aggiungi un titolo, scegli un tema (Amore, Viaggi, Tesoro o Standard) e personalizzala come vuoi.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titolo</FormLabel>
                  <FormControl>
                    <Input placeholder="Es. La mia mappa personale" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Selettore Tema Mappa */}
            <FormField
              control={form.control}
              name="theme"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tema Mappa</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value || "classic"}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona un tema" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="classic">Amore (Classico)</SelectItem>
                      <SelectItem value="travel">Viaggi (Diario)</SelectItem>
                      <SelectItem value="treasure">Mappa del Tesoro (Vintage)</SelectItem>
                      <SelectItem value="standard">Standard (Neutro)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
                Annulla
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Creazione..." : "Crea Mappa"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}