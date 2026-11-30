import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Trang quản trị chạy độc lập với website bán hàng: cổng 5174 khi phát triển.
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, strictPort: true },
})
