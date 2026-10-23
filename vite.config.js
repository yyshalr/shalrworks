import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: resolve("index.html"),
        videoWorks: resolve("video-works.html"),
        photoWorks: resolve("photo-works.html"),
        contact: resolve("contact.html"),
      },
    },
  },
});
