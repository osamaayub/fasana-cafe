import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fasana Café",
    short_name: "Fasana",
    description: "Book-themed café, kitchen and bookstore in Bahria Town, Lahore. See the menu and book a table.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7f3",
    theme_color: "#0d1526",
    categories: ["food", "lifestyle"],
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
