import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';
// eslint-disable-next-line no-restricted-imports -- Vite doesn't read the path aliases for its own config.
import { getContentSecurityPolicy } from '../../../packages/core/src/contentSecurityPolicy.ts';

const YEAR = 365 * 24 * 60 * 60;

const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;

const getHeaders = (scriptHashes: string[]): Record<string, Record<string, string>> => ({
  '/*': {
    'Content-Security-Policy': getContentSecurityPolicy(scriptHashes),
    'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    'Strict-Transport-Security': `max-age=${YEAR}`,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'noindex, nofollow',
  },

  // Their names change with what's in them. Cloudflare has browsers check everything else each time.
  '/assets/*': { 'Cache-Control': `public, max-age=${YEAR}, immutable` },

  '/version.json': { 'Cache-Control': 'no-store' },
});

const hash = (script: string) => `sha256-${createHash('sha256').update(script).digest('base64')}`;

/** The `_headers` file that tells Cloudflare what to send with the files. */
export const siteHeaders = (): Plugin => ({
  name: 'site-headers',
  apply: 'build',
  enforce: 'post',

  generateBundle: {
    order: 'post',

    handler(_options, bundle) {
      const pages = Object.values(bundle).filter((file) => file.type === 'asset' && file.fileName.endsWith('.html'));

      // The map with the names of the files, and the one that sends people from the home page to the app.
      const scripts = pages
        .flatMap((page) => [...String('source' in page && page.source).matchAll(INLINE_SCRIPT)])
        .map(([, script = '']) => hash(script));

      const source = Object.entries(getHeaders(scripts))
        .map(([path, headers]) => {
          return [path, ...Object.entries(headers).map((entry) => `  ${entry.join(': ')}`)].join('\n');
        })
        .join('\n\n');

      this.emitFile({ type: 'asset', fileName: '_headers', source: `${source}\n` });
    },
  },
});
