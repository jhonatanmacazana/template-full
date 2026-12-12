import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import evlog from "evlog/nitro/v3";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 3000,
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      // The landing page is static HTML, every other page loads the shell and renders in the browser
      pages: [{ path: "/" }],
      prerender: { enabled: true, autoStaticPathsDiscovery: false, crawlLinks: false },
      spa: { enabled: true, maskPath: "/login" },
    }),
    nitro({
      experimental: {
        asyncContext: true,
      },
      modules: [
        evlog({
          env: { service: "template-full" },
        }),
      ],
      preset: "vercel",
      vercel: {
        config: {
          version: 3,
          routes: [
            {
              src: "/assets/(.*)",
              headers: {
                "cache-control": "public, max-age=31536000, immutable",
              },
            },
            {
              src: "/api/(.*)",
              dest: "/__server",
            },
            {
              src: "/_serverFn/(.*)",
              dest: "/__server",
            },
            {
              src: "/",
              dest: "/index.html",
            },
            {
              // Paths with a file extension are left for the static files
              src: "/(?!.*\\.\\w+$).+",
              dest: "/_shell.html",
            },
          ],
        },
      },
    }),
    viteReact(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
});
