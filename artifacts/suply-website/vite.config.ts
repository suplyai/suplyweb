import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
import { earlyLangScript } from "./src/i18n/langPreference";

const isSsrBuild = !!process.env.BUILD_SSR;

const rawPort = process.env.PORT;

if (!rawPort && !isSsrBuild) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = isSsrBuild ? 3000 : Number(rawPort);

if (!isSsrBuild && (Number.isNaN(port) || port <= 0)) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH ?? "/";

if (!process.env.BASE_PATH && !isSsrBuild) {
  throw new Error(
    "BASE_PATH environment variable is required but was not provided.",
  );
}

export default defineConfig({
  base: basePath,
  plugins: [
    {
      // Moves a visitor who reads Spanish to the Spanish page before anything is drawn. It goes
      // where index.html marks it: after <meta charset> and the page's title and share tags, which
      // link previews read first, and before any stylesheet, so nothing holds it up.
      name: "suply-early-lang",
      transformIndexHtml: (html) => {
        if (!html.includes("<!--early-lang-->")) throw new Error("index.html has lost its <!--early-lang--> marker.");
        return html.replace("<!--early-lang-->", () => `<script>${earlyLangScript(basePath)}</script>`);
      },
    },
    react(),
    tailwindcss({ optimize: false }),
    ...(isSsrBuild ? [] : [runtimeErrorOverlay()]),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined &&
    !isSsrBuild
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
      "@workspace/api-zod": path.resolve(import.meta.dirname, "..", "..", "lib", "api-zod", "src", "index.ts"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: isSsrBuild
      ? path.resolve(import.meta.dirname, "dist/server")
      : path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    // Local development only: set API_PROXY_TARGET (e.g. http://localhost:8080)
    // to send /api requests to a locally running api-server.
    ...(process.env.API_PROXY_TARGET
      ? { proxy: { "/api": { target: process.env.API_PROXY_TARGET, changeOrigin: true } } }
      : {}),
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
  ssr: isSsrBuild
    ? {
        noExternal: ["react-helmet-async"],
      }
    : undefined,
});
