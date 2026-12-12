import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The admin lives at /data-admin (raoandsapru.com/data-admin forwards to the Express server, which serves this
// build and its API under the same path). In development Vite forwards /data-admin/api to Express on :4000.
export default defineConfig({
  base: "/data-admin/",
  plugins: [react()],
  server: { proxy: { "/data-admin/api": "http://localhost:4000" } },
});
