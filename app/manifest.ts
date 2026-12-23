import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "M S Enterprises",
    short_name: "M S Enterprises",
    description:
      "Roller, zebra, wooden, Venetian, vertical, bamboo and PVC blinds for homes, offices and industry. Mumbai.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F4EE",
    theme_color: "#F7F4EE",
    icons: [
      {
        src: "/images/favicon-48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/images/favicon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/images/favicon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
