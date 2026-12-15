import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {VitePWA} from 'vite-plugin-pwa'
const rootDir=decodeURIComponent(new URL('.',import.meta.url).pathname).replace(/^\/([A-Za-z]:)/,'$1')
export default defineConfig({resolve:{alias:{'@':rootDir}},server:{host:'0.0.0.0',port:3000,allowedHosts:['questline-app-design-c9e12f32bd3a304d.v0.build','questline-social-hub-upgrade-f8ee97045c285de5.v0.build']},plugins:[react(),tailwind(),VitePWA({manifest:false,registerType:'autoUpdate',workbox:{maximumFileSizeToCacheInBytes:8000000,globPatterns:['**/*.{js,css,html,woff2,ttf,json,png,webp}']}})]})
