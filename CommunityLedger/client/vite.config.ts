import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    server: {
        proxy: {
            "/auth": {
                target: "https://localhost:44333",
                changeOrigin: true,
                secure: false,
            },
            "/api": {
                target: "https://localhost:44333",
                changeOrigin: true,
                secure: false,
            },
        },
    },
});