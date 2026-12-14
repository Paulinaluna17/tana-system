import type { MetadataRoute } from "next";

/** Permite "Agregar a la pantalla de inicio" en el celular y abrirlo como una app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tana Studio · Calendario de contenidos",
    short_name: "Tana",
    description: "Calendario de contenidos, aprobaciones y pagos.",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F3EF",
    theme_color: "#7E1624",
    lang: "es-AR",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
