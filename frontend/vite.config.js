import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/node_modules/recharts/")) return "charts";
          if (id.includes("/node_modules/react-router")) return "router";
          if (id.includes("/node_modules/react-dom/") || id.includes("/node_modules/react/") || id.includes("/node_modules/scheduler/")) return "react";
          if (id.includes("/node_modules/lucide-react/")) return "icons";
          if (id.includes("/node_modules/i18next/") || id.includes("/node_modules/react-i18next/")) return "i18n";
          if (id.includes("/node_modules/zod/") || id.includes("/node_modules/@hookform/") || id.includes("/node_modules/react-hook-form/")) return "forms";
          if (id.includes("/node_modules/")) return "vendor";
        },
      },
    },
  },
});
