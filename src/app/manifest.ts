import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Shadow Play",
    short_name: "Shadow Play",
    description: "Browse movies, series and anime.",
    start_url: "/",
    display: "standalone",
    background_color: "#070709",
    theme_color: "#E8174F",
    icons: [
      { src: "/shadowplay-logo.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/shadowplay-logo.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
