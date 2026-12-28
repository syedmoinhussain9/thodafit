import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ThodaFit — 0.1% Better Every Day",
    short_name: "ThodaFit",
    description:
      "Offline-first, zero-guilt personal health register and sports companion.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F9F7",
    theme_color: "#3E7C59",
    orientation: "portrait",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
