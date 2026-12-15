import type { MetadataRoute } from "next";
import { club } from "@/content/site";
import { defaultDescription } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: club.name,
    short_name: club.shortName,
    description: defaultDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#050F09",
    theme_color: "#050F09",
    lang: "tr",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
