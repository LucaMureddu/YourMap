"use client";
import React from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LoveMap } from '@/types/index';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/hooks/useAuth';
import { toast } from 'sonner';
import { Heart, Plane, Gem, Map as MapIcon, MoreVertical, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface MapCardProps {
  map: LoveMap;
  onDeleted?: (mapId: string) => void;
}

export const MapCard: React.FC<MapCardProps> = ({ map, onDeleted }) => {
  const { user, token } = useAuth();
  const router = useRouter();
  
  // === Tema Card (Amore / Viaggi / Tesoro) ===
  const getThemeConfig = (theme?: string) => {
    const t = (theme || 'classic').toLowerCase();
    switch (t) {
      case 'travel':
        return {
          label: 'Viaggi',
          border: 'border-sky-200 hover:border-sky-300',
          pill: 'bg-sky-100 text-sky-700',
          iconColor: 'text-sky-600',
          glow: 'from-sky-100/60 to-sky-200/40',
        };
      case 'treasure':
        return {
          label: 'Tesoro',
          border: 'border-amber-200 hover:border-amber-300',
          pill: 'bg-amber-100 text-amber-700',
          iconColor: 'text-amber-600',
          glow: 'from-amber-100/60 to-amber-200/40',
        };
      case 'standard':
        return {
          label: 'Standard',
          border: 'border-gray-200 hover:border-gray-300',
          pill: 'bg-gray-100 text-gray-700',
          iconColor: 'text-gray-700',
          glow: 'from-gray-100/60 to-gray-200/40',
        };
      case 'love':
      case 'classic':
      default:
        return {
          label: 'Amore',
          border: 'border-rose-200 hover:border-rose-300',
          pill: 'bg-rose-100 text-rose-700',
          iconColor: 'text-rose-600',
          glow: 'from-rose-100/60 to-rose-200/40',
        };
    }
  };
  const themeCfg = getThemeConfig(map.theme);
  const handleDelete = async () => {
    if (!token) {
      toast.error('Devi essere autenticato.');
      return;
    }
    try {
      const res = await fetch(`/api/maps?mapId=${map.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error('Solo il proprietario può eliminare la mappa.');
      }
      toast.success('Mappa eliminata con successo.');
      onDeleted?.(map.id);
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Errore durante l\'eliminazione.';
      console.error('Errore eliminazione mappa:', error);
      toast.error(message);
    }
  };

  const headerGradient: Record<string, string> = {
    travel: 'from-sky-100 to-sky-200',
    treasure: 'from-amber-100 to-amber-200',
    standard: 'from-gray-100 to-gray-200',
    love: 'from-rose-100 to-rose-200',
    classic: 'from-rose-100 to-rose-200',
  };
  const gradientKey = (map.theme?.toLowerCase() ?? 'classic') in headerGradient ? map.theme!.toLowerCase() : 'classic';

  return (
    <Link href={`/${map.id}`} className="group block">
      <div className={`relative bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5`}>

        {/* Banda colorata in cima */}
        <div className={`h-24 bg-gradient-to-br ${headerGradient[gradientKey]} flex items-center justify-center relative overflow-hidden`}>
          <div className="absolute inset-0 opacity-30"
            style={{ backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.06) 1px, transparent 1px)', backgroundSize: '18px 18px' }}
          />
          <span className={`relative inline-flex items-center justify-center w-12 h-12 rounded-2xl ${themeCfg.pill} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
            {map.theme?.toLowerCase() === 'travel' ? <Plane className={`w-6 h-6 ${themeCfg.iconColor}`} /> :
             map.theme?.toLowerCase() === 'treasure' ? <Gem className={`w-6 h-6 ${themeCfg.iconColor}`} /> :
             map.theme?.toLowerCase() === 'standard' ? <MapIcon className={`w-6 h-6 ${themeCfg.iconColor}`} /> :
             <Heart className={`w-6 h-6 ${themeCfg.iconColor}`} />}
          </span>
        </div>

        {/* Corpo card */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-gray-900 line-clamp-1 text-base leading-tight">{map.title}</h3>
            <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${themeCfg.pill}`}>{themeCfg.label}</span>
          </div>

          {map.sharedWith && map.sharedWith.length > 0 && (
            <p className="text-xs text-gray-400 flex items-center gap-1">
              <span>👥</span>
              Condivisa con {map.sharedWith.length} {map.sharedWith.length === 1 ? 'persona' : 'persone'}
            </p>
          )}
        </div>

        {/* Menu elimina */}
        {user?.uid === map.ownerId && (
          <div className="absolute top-2 right-2 z-10" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
            <AlertDialog>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7 bg-white/70 hover:bg-white backdrop-blur-sm text-gray-500 rounded-lg">
                    <MoreVertical className="w-3.5 h-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10" onSelect={(e) => e.preventDefault()}>
                      <Trash2 className="w-4 h-4 mr-2" /> Elimina Mappa
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                </DropdownMenuContent>
              </DropdownMenu>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Sei sicuro?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Questa azione è permanente. Eliminerà la mappa "{map.title}" e tutti i suoi ricordi.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annulla</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Elimina
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>
    </Link>
  );
};