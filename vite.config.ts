import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  base: "/EarthquakeExplorer/",
  plugins: [react()],
  server: {
    open: true,
  },
  build: {
    outDir: "dist",
    cssMinify: false, // Lightning CSS minification broke Calcite/ArcGIS styles in production builds, worked in dev
  },
});