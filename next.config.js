/* eslint-disable @typescript-eslint/no-var-requires */
// --- 1. Importa il plugin PWA ---
const withPWA = require("@ducanh2912/next-pwa").default({
  dest: "public", // Destinazione
  register: true, // Registra il Service Worker
  skipWaiting: true, // Carica subito la nuova versione
  disable: process.env.NODE_ENV === "development", // Disabilita in dev
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["react-map-gl", "mapbox-gl"],
  // Aggiungeremo qui eventuali domini di immagini (es. Firebase Storage)
  // quando implementeremo l'upload.
  // Explicitly configure Turbopack to silence Next 16 error when using plugins
  turbopack: {},
};

// --- 2. Esporta la config "wrappata" ---
module.exports = withPWA(nextConfig);