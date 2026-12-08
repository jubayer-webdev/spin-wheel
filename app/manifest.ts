import type { MetadataRoute } from "next";

const manifest = (): MetadataRoute.Manifest => {
    return {
        name: "Spin Wheel",
        short_name: "Spin Wheel",
        description: "Add participant names, spin the wheel, and see who the pointer lands on.",
        start_url: "/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#3a46d6",
        icons: [
            {
                src: "/android-chrome-192x192.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/android-chrome-512x512.png",
                sizes: "512x512",
                type: "image/png",
            },
        ],
    };
};

export default manifest;
