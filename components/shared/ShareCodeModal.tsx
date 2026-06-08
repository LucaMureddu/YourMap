"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/hooks/useAuth";
import { toast } from "sonner";
import { Copy, Check } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ShareCodeModalProps {
  mapId: string;
  children: React.ReactNode; // usato come DialogTrigger (asChild)
}

export default function ShareCodeModal({ mapId, children }: ShareCodeModalProps) {
  const { token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [didCopy, setDidCopy] = useState(false);

  const onOpenModal = async () => {
    setIsOpen(true);
    setIsLoading(true);
    setJoinCode(null);
    setDidCopy(false);
    try {
      if (!token) {
        toast.error("Autenticazione richiesta.");
        return;
      }
      const res = await fetch("/api/maps/share-code", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mapId }),
      });
      if (res.ok) {
        const data = await res.json();
        setJoinCode(data.code);
      } else if (res.status === 403) {
        toast.error("Solo il proprietario può generare un codice.");
      } else {
        toast.error("Errore... riprova.");
      }
    } catch (err) {
      console.error("Errore share-code:", err);
      toast.error("Errore di connessione. Riprova più tardi.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!joinCode) return;
    navigator.clipboard.writeText(joinCode);
    toast.success("Codice copiato negli appunti!");
    setDidCopy(true);
    setTimeout(() => setDidCopy(false), 2000);
  };

  const trigger = React.isValidElement(children)
    ? React.cloneElement(children as React.ReactElement<any>, {
        onClick: (e: any) => {
          const orig = (children as any)?.props?.onClick;
          if (typeof orig === "function") orig(e);
          onOpenModal();
        },
      })
    : <span onClick={onOpenModal}>{children}</span>;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <TooltipProvider>
          <DialogHeader>
            <DialogTitle>Invita il partner</DialogTitle>
            <DialogDescription>
              Condividi questo codice con chi desideri invitare: consente l’accesso alla vostra mappa.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2">
            {isLoading ? (
              <div className="flex items-center justify-center py-6">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-600" />
              </div>
            ) : joinCode ? (
              <div className="flex items-center justify-center gap-2 bg-muted p-4 rounded-md">
                <span className="text-2xl font-bold tracking-widest select-all">{joinCode}</span>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button onClick={handleCopy} size="icon" variant="ghost">
                      {didCopy ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span className="sr-only">Copia codice</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Copia codice</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground text-center py-4">
                Clicca sul pulsante per generare il codice.
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Chiudi</Button>
          </div>
        </TooltipProvider>
      </DialogContent>
    </Dialog>
  );
}