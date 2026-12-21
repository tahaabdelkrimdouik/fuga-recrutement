import type { MetadataRoute } from "next";

/** Makes the app installable. No service worker: without a network, nothing opens. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fuga Recrutement",
    short_name: "Fuga",
    description: "Suivi des candidats, de l'appel RH à la décision d'embauche",
    lang: "fr",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f4e8",
    theme_color: "#f8f4e8",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
