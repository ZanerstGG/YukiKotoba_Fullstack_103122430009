import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Alamat backend ditanam ke file JavaScript saat build. Kalau lupa diisi di Vercel,
// web yang sudah online akan memanggil localhost, jadi build-nya sengaja digagalkan.
if (process.env.VERCEL && !process.env.VITE_API_URL) {
  throw new Error('VITE_API_URL belum diisi di Environment Variables Vercel')
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // jsdom: lingkungan "browser tiruan" (ada localStorage, window, dsb.) untuk unit test
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
  },
})
