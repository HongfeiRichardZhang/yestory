import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icons/apple-touch-icon.png', 'icons/favicon.png', 'photos/*.jpg', 'avatar-demo.png'],
    manifest: {
      name: 'Yestory 昔语',
      short_name: '昔语',
      description: '帮老人把一生讲成故事，写成一本书。（网页演示版）',
      lang: 'zh-CN',
      start_url: './',
      scope: './',
      display: 'standalone',
      orientation: 'portrait',
      background_color: '#F8F5ED',
      theme_color: '#F8F5ED',
      icons: [
        { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,png,jpg,svg,woff2}'],
      // 书页图片较多，阅读时再缓存，不放进首次安装
      globIgnores: ['books/**', 'preset/**'],
      // 录音较大，首次播放时再缓存
      runtimeCaching: [
        {
          urlPattern: /\/(books|preset)\/.*\.(webp|mp4|m4a)$/,
          handler: 'CacheFirst',
          options: { cacheName: 'books', rangeRequests: true, expiration: { maxEntries: 160 }, cacheableResponse: { statuses: [200] } },
        },
        {
          urlPattern: /\/voice\/.*\.m4a$/,
          handler: 'CacheFirst',
          options: { cacheName: 'voice', rangeRequests: true, cacheableResponse: { statuses: [200] } },
        },
      ],
      navigateFallback: 'index.html',
    },
  }), cloudflare()],
})
