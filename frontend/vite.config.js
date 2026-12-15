import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, API, admin and uploads are proxied to FastAPI on :8000
const backend = process.env.VITE_BACKEND || "http://localhost:8000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": backend,
      "/uploads": backend,
      "/admin": backend,
    },
  },
});
