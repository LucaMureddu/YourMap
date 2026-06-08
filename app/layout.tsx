// Root layout for YourMap using Next.js App Router
// Tailwind CSS will be wired via globals.css in a future step
import React from "react";
import type { Metadata, Viewport } from "next";
// Ensure global styles are loaded for shadcn/ui tokens
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/hooks/useAuth";
import { Footer } from "@/components/shared/Footer";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { GeistSans } from "geist/font/sans";
import { Playfair_Display } from "next/font/google";

// Configure premium brand fonts
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "700"],
});

export const viewport: Viewport = {
  themeColor: "#4F7942",
};

export const metadata: Metadata = {
  title: {
    template: "%s | YourMap",
    default: "YourMap - Crea mappe tematiche personalizzabili",
  },
  description:
    "Crea, personalizza e condividi mappe tematiche per amore, viaggi, tesoro o qualsiasi tua idea.",
  manifest: "/manifest.json",
  openGraph: {
    title: "YourMap - Crea mappe tematiche personalizzabili",
    description: "Le tue storie, mappate secondo i tuoi desideri.",
    url: "https://yourmap.example.com",
    siteName: "YourMap",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
      },
    ],
    locale: "it_IT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "YourMap - Crea mappe tematiche personalizzabili",
    description: "Le tue storie, mappate secondo i tuoi desideri.",
    images: ["/twitter-image.svg"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it" className={`${GeistSans.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-background font-sans antialiased text-foreground">
        <AuthProvider>
          <ErrorBoundary>
            {children}
            <Toaster richColors />
            <Footer />
          </ErrorBoundary>
        </AuthProvider>
      </body>
    </html>
  );
}