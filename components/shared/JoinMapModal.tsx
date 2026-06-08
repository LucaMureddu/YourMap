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
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/lib/hooks/useAuth";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const formSchema = z.object({
  joinCode: z
    .string()
    .min(6, "Il codice deve essere di 6 caratteri.")
    .max(6),
});

type FormValues = z.infer<typeof formSchema>;

interface JoinMapModalProps {
  children: React.ReactNode; // usato come DialogTrigger
}

export function JoinMapModal({ children }: JoinMapModalProps) {
  const { token } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { joinCode: "" },
  });

  const onSubmit = async (values: FormValues) => {
    if (!token) {
      toast.error("Devi effettuare l'accesso per unirti a una mappa.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/maps/join", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      if (res.ok) {
        toast.success("Ti sei unito alla mappa!");
        setIsOpen(false);
        form.reset();
        // Aggiorna la dashboard per mostrare la nuova mappa
        router.refresh();
      } else if (res.status === 404) {
        toast.error("Codice non valido o scaduto.");
      } else {
        toast.error("Errore... riprova.");
      }
    } catch (err) {
      console.error("Errore nel join della mappa:", err);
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
          <DialogTitle>Unisciti a una mappa</DialogTitle>
          <DialogDescription>
            Inserisci il codice a 6 caratteri che hai ricevuto e unisciti alla mappa su YourMap.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="joinCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Codice</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="ABC123"
                      {...field}
                      maxLength={6}
                      className="uppercase tracking-widest"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
                Annulla
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Unione..." : "Unisciti"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}