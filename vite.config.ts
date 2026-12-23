import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

function amxwaveDevApiPlugin(serverEnv: Record<string, string>): Plugin {
  // Populate Node server-side process.env ONLY (never injected into browser bundle)
  for (const [k, v] of Object.entries(serverEnv)) {
    if (!k.startsWith('VITE_') && process.env[k] === undefined && v) {
      process.env[k] = v;
    }
  }

  const routes: Record<string, string> = {
    '/api/health': '/api/health.ts',
    '/api/ai/status': '/api/ai/status.ts',
    '/api/ai/generate': '/api/ai/generate.ts',
    '/api/analytics/track': '/api/analytics/track.ts',
    '/api/content': '/api/content/index.ts',
    '/api/admin/login': '/api/admin/login.ts',
    '/api/admin/logout': '/api/admin/logout.ts',
    '/api/admin/me': '/api/admin/me.ts',
    '/api/admin/analytics': '/api/admin/analytics.ts',
    '/api/admin/limits': '/api/admin/limits.ts',
    '/api/admin/content': '/api/admin/content.ts',
    '/api/admin/logs': '/api/admin/logs.ts',
  };

  return {
    name: 'amxwave-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const rawUrl = req.url || '/';
        const pathname = rawUrl.split('?')[0].replace(/\/+$/, '') || '/';
        const target = routes[pathname];
        if (!target) return next();

        try {
          const mod = await server.ssrLoadModule(target);
          if (typeof mod.default === 'function') {
            await mod.default(req, res);
            return;
          }
          next();
        } catch (err) {
          console.error(`[dev-api] Error handling ${pathname}:`, err instanceof Error ? err.message : 'unknown');
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Internal server error' }));
          }
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Load ALL env vars for server-side API middleware only (Vite still only exposes VITE_* to client code)
  const serverEnv = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), amxwaveDevApiPlugin(serverEnv)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    optimizeDeps: {
      exclude: ['pdfjs-dist'],
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', 'lucide-react'],
          },
        },
      },
    },
  };
});
