import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      // 开发期把 /api 代理到后端；按需修改 target
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
