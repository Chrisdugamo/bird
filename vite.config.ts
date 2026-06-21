import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "/" on Vercel/Docker (domain root); GitHub Pages sets VITE_BASE=/bird/.
// We use HashRouter, so client-side routing works on any static host.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || "/",
  server: {
    host: true,
    port: 5173,
  },
});
