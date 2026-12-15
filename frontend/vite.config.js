import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // jsdom: lingkungan "browser tiruan" (ada localStorage, window, dsb.) untuk unit test
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
  },
})
