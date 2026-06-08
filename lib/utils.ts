import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// Utilità condivise per l'intera app
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function noop(): void {
  // placeholder
}