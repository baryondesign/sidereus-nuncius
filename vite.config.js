import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// Static single-page prototype. No backend, no proxying.
export default defineConfig({
    plugins: [react()],
});
