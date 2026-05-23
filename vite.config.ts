import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// VITE_API_TARGET overrides the dev-server proxy target (default :8080).
// Use http://localhost:8090 when the AI Act demo's ingestion service holds :8080.
const apiTarget = process.env.VITE_API_TARGET || "http://localhost:8080";
const wsTarget = apiTarget.replace(/^http/, "ws");

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": apiTarget,
      "/ws": { target: wsTarget, ws: true },
      "/actuator": apiTarget,
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — split recharts into its
        // own chunk so the initial page-load JS doesn't include the chart lib
        // when the user lands somewhere other than the dashboard. Recharts is
        // ~400 KB uncompressed (~110 KB gzipped) ; isolating it lets other
        // routes load fast.
        manualChunks: {
          recharts: ["recharts"],
        },
      },
    },
  },
});
