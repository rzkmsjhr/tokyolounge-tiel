/**
 * Build step for Cloudflare Workers (DEPLOY_TARGET=cloudflare, see docs/DEPLOY_CLOUDFLARE.md).
 * The Worker has no server code: it serves dist/client as static assets. This turns what the
 * Node server does into Cloudflare's own files:
 *
 *   _headers       the security headers and CSP from dist/_headers.json, plus caching
 *   _redirects     the redirects managed in Keystatic
 *   .assetsignore  leaves the CMS bundle out of the upload, because the CMS doesn't run there
 *
 * It reads _headers.json, so it must come after staticSecurityHeaders() in astro.config.mjs.
 */
import fs from 'node:fs';
import type { AstroIntegration } from 'astro';

type Redirects = Record<string, { status: number; destination: string }>;

/** Cloudflare refuses longer lines in _headers. */
const MAX_HEADER_LINE = 2000;

export default function cloudflareAssets(opts: { enabled: boolean; redirects: Redirects }): AstroIntegration {
  let outDir: URL;
  return {
    name: 'agency:cloudflare-assets',
    hooks: {
      'astro:config:done': ({ config }) => {
        outDir = config.outDir;
      },
      'astro:build:done': ({ dir, logger }) => {
        if (!opts.enabled) return;

        // Every page has the same header set (see static-headers.ts), so one rule covers the site.
        const [page] = JSON.parse(fs.readFileSync(new URL('_headers.json', outDir), 'utf8')) as Array<{
          headers: Array<{ key: string; value: string }>;
        }>;
        if (!page) throw new Error('_headers.json is empty: the site would go live without security headers.');
        const security = page.headers.map(({ key, value }) => `  ${key}: ${value}`);
        const tooLong = security.find((line) => line.length > MAX_HEADER_LINE);
        if (tooLong) throw new Error(`Header line over Cloudflare's ${MAX_HEADER_LINE} characters: ${tooLong.slice(0, 60)}…`);

        const headers = [
          '/*',
          ...security,
          '',
          '# File names or ?v= change with the content, so these can be cached for good.',
          '/_astro/*',
          '  ! Cache-Control',
          '  Cache-Control: public, max-age=31536000, immutable',
          '',
          '# Only the real domain belongs in search engines.',
          'https://:worker.:account.workers.dev/*',
          '  X-Robots-Tag: noindex',
          '',
        ];
        fs.writeFileSync(new URL('_headers', dir), headers.join('\n'));

        const redirects = Object.entries(opts.redirects).map(([from, { destination, status }]) => `${from} ${destination} ${status}`);
        fs.writeFileSync(new URL('_redirects', dir), redirects.join('\n') + '\n');

        fs.writeFileSync(new URL('.assetsignore', dir), '_astro/keystatic-page.*\n');
        logger.info(`Wrote _headers, ${redirects.length} redirects and .assetsignore for Cloudflare Workers`);
      },
    },
  };
}
