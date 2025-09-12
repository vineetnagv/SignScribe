import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    host: true,
    port: 5173,
    // Note: HTTPS is disabled for development to avoid SSL certificate issues
    // Camera/microphone permissions will work in production with proper HTTPS
    // To test HTTPS locally, run: npm run dev:https
  },
});
