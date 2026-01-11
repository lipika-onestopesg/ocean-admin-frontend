import path from "path"
import react from "@vitejs/plugin-react"
import { viteStaticCopy } from 'vite-plugin-static-copy';
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(),
    viteStaticCopy({
      targets: [
        {
          src: path.resolve(__dirname, 'node_modules/tinymce'),
          dest: ''
        }
      ]
    })],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
