import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import * as path from "path";
import checker from "vite-plugin-checker";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "url";

const safePath = (p) => p ?? fileURLToPath(new URL("./src", import.meta.url));
export default defineConfig({
  cacheDir: "node_modules/.vite",

  plugins: [
    tailwindcss(),

    react(),
    checker({
      typescript: process.env.CI !== "true",
      // eslint: {
      //     lintCommand: 'eslint -c ./eslint.config.js ./src'
      // }
    }),
  ],
  resolve: {
    dedupe: ["react", "react-dom"], // ✅ THÊM DÒNG NÀY
    alias: {
      "@": safePath(path.resolve(__dirname, "src")),
      src: safePath(path.resolve(__dirname, "src")),
      components: safePath(path.resolve(__dirname, "src/components")),
      utils: path.resolve(__dirname, "src/utils"),
      store: path.resolve(__dirname, "src/store"),
      api: path.resolve(__dirname, "src/api"),
      pages: path.resolve(__dirname, "src/pages"),
      i18n: path.resolve(__dirname, "src/i18n"),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        includePaths: [
          path.resolve(__dirname, "src/styles"),
          path.resolve(__dirname, "node_modules"),
        ],
        api: "modern",
        quietDeps: true,
      },
    },
    preprocessorMaxWorkers: 0,
  },
  optimizeDeps: {
    esbuildOptions: { loader: { ".jsx": "jsx" } },
  },
  server: {
    host: "0.0.0.0", // ✅ Cho phép truy cập từ network
    port: 3000,
    strictPort: false,
  },
  build: {
    sourcemap: false,
    minify: "esbuild",
    reportCompressedSize: false,
    chunkSizeWarningLimit: 5000,

    rollupOptions: {
      output: {
        // manualChunks(id) {
        //   if (!id.includes("node_modules")) return;

        //   const parts = id.split("node_modules/")[1].split("/");
        //   const pkg = parts[0].startsWith("@") ? `${parts[0]}/${parts[1]}` : parts[0];

        //   // Split react-icons per sub-library (fa, md, bs, tb, io, io5...)
        //   if (pkg === "react-icons") {
        //     return `react-icons-${parts[1] ?? "core"}`;
        //   }

        //   // DevExtreme (monolithic — keep together)
        //   if (pkg === "devextreme" || pkg === "devextreme-react") {
        //     return "devextreme";
        //   }

        //   // scoped packages (@tanstack, @vitejs...)
        //   if (parts[0].startsWith("@")) {
        //     return `${parts[0]}-${parts[1]}`;
        //   }

        //   return pkg;
        // },
        manualChunks(id) {
          if (id.includes("devextreme")) {
            return "devextreme";
          }

          if (id.includes("react-icons")) {
            return "react-icons";
          }

          if (id.includes("devextreme-exceljs-fork")) {
            return "excel";
          }
        },
      },
    },
  },
});
