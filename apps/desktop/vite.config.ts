import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

const webDir = path.resolve(import.meta.dirname, "../web");

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  base: "./",
  resolve: {
    alias: { "@web": webDir },
    dedupe: ["three", "react", "react-dom", "@react-three/fiber", "@pixiv/three-vrm"],
  },
  server: { port: 1420, strictPort: true, fs: { allow: [import.meta.dirname, webDir] } },
  build: { target: "es2022", chunkSizeWarningLimit: 1500 },
  test: { environment: "node", include: ["tests/**/*.test.ts"] },
});
