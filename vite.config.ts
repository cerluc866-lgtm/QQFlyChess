import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const REPO_NAME = 'QQFlyChess';

export default defineConfig(({ mode }) => {
  const isPages = mode === 'pages';
  const base = isPages ? `/${REPO_NAME}/` : '/';

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png'],
        manifest: {
          name: '心航线 · 情侣双人互动游戏',
          short_name: '心航线',
          description: '打开就能玩的情侣双人互动游戏：飞行棋、抽卡、扫雷、骰子与轮流抽姿势卡。',
          theme_color: '#0B1026',
          background_color: '#0B1026',
          display: 'standalone',
          orientation: 'portrait-primary',
          lang: 'zh-CN',
          start_url: base,
          scope: base,
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
          navigateFallback: `${base}index.html`,
          cleanupOutdatedCaches: true
        }
      })
    ],
    server: {
      host: '0.0.0.0',
      port: 5173
    },
    preview: {
      host: '0.0.0.0',
      port: 4173
    }
  };
});
