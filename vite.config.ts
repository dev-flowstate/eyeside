import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Only one build-time variable is read below, so this avoids pulling in @types/node.
declare const process: { env: Record<string, string | undefined> };

/**
 * Link previews (WhatsApp, etc.) need an absolute image URL. On Vercel the build knows the site's
 * address (VERCEL_PROJECT_PRODUCTION_URL); locally the image path simply stays relative.
 */
function shareImageUrl(): Plugin {
  return {
    name: 'eyeside-share-image-url',
    transformIndexHtml(html) {
      const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
      return html.replaceAll('__SITE_ORIGIN__', host ? `https://${host}` : '');
    },
  };
}

export default defineConfig({
  plugins: [react(), shareImageUrl()],
  // Listen on the LAN too, so a phone on the same Wi-Fi can open the dev server.
  server: { host: true },
  // Three pages: the app, the short ad (/ad) and the 1600 x 1000 cover (/cover); see vercel.json.
  build: { rollupOptions: { input: { main: 'index.html', ad: 'ad.html', cover: 'cover.html' } } },
});
