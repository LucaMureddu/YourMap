import Link from "next/link";
import { Twitter, Instagram, Github } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full">
      {/* --- DIVISORE "MOSSO" (WAVY SVG) --- */}
      <div className="bg-white dark:bg-gray-950">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" aria-hidden="true" className="w-full h-auto">
          <path
            fill="hsl(var(--brand))"
            fillOpacity="1"
            d="M0,192L80,186.7C160,181,320,171,480,181.3C640,192,800,224,960,229.3C1120,235,1280,213,1360,202.7L1440,192L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"
          ></path>
        </svg>
      </div>

      {/* --- CONTENUTO FOOTER "PREMIUM" --- */}
      <div className="bg-brand text-brand-foreground p-8">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          {/* Logo/Home Link */}
          <Link href="/" className="text-2xl font-bold font-serif">
            YourMap
          </Link>

          {/* Copyright */}
          <p className="text-sm text-brand-foreground/70">
            © {new Date().getFullYear()} YourMap. Tutti i diritti riservati.
          </p>

          {/* Social Links */}
          <div className="flex gap-4">
            <Link href="#" className="text-brand-foreground/70 hover:text-brand-foreground transition-colors" aria-label="Twitter">
              <Twitter className="w-5 h-5" />
            </Link>
            <Link href="#" className="text-brand-foreground/70 hover:text-brand-foreground transition-colors" aria-label="Instagram">
              <Instagram className="w-5 h-5" />
            </Link>
            <Link href="#" className="text-brand-foreground/70 hover:text-brand-foreground transition-colors" aria-label="Github">
              <Github className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}