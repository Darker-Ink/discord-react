import type { Plugin } from 'vite';

const INLINE_MAP = '//# sourceMappingURL=data:application/json;base64,';

const MAP_QUERY = 'source-map';

const MAP_HEADER = 'x-with-source-map';

const findMap = (code: string) => {
  const start = code.lastIndexOf(INLINE_MAP);

  return start === -1 ? null : { code: code.slice(0, start), map: code.slice(start + INLINE_MAP.length) };
};

const isMapRequest = (query: URLSearchParams) => query.has(MAP_QUERY);

/**
 * In dev mode, Vite puts the source map into each of the app's thousands of files, and the browser keeps all of it in
 * memory. With this, a map has an address of its own, which the browser only asks for when its DevTools are open.
 */
export const devSourceMaps = (): Plugin => ({
  name: 'dev-source-maps',
  apply: 'serve',

  configureServer: ({ middlewares }) => {
    middlewares.use((request, response, next) => {
      const { url = '', method, headers } = request;
      const [path, search = ''] = url.split('?');

      if (method !== 'GET' || headers[MAP_HEADER]) {
        return next();
      }

      if (isMapRequest(new URLSearchParams(search))) {
        const query = search.split('&').filter((part) => !isMapRequest(new URLSearchParams(part)));
        const address = `http://${headers.host}${path}${query.length ? `?${query.join('&')}` : ''}`;

        fetch(address, { headers: { [MAP_HEADER]: '1' } })
          .then((file) => file.text())
          .then((code) => {
            const map = findMap(code)?.map;

            response.writeHead(map ? 200 : 404, { 'content-type': 'application/json' });
            response.end(map && Buffer.from(map, 'base64'));
          })
          .catch(next);

        return;
      }

      const end = response.end.bind(response) as (content?: unknown, ...rest: unknown[]) => typeof response;

      response.end = ((content?: unknown, ...rest: unknown[]) => {
        const isCode = String(response.getHeader('content-type')).startsWith('text/javascript');
        const found = isCode && (typeof content === 'string' || Buffer.isBuffer(content)) && findMap(String(content));

        if (!found) {
          return end(content, ...rest);
        }

        return end(`${found.code}//# sourceMappingURL=${url}${search ? '&' : '?'}${MAP_QUERY}\n`, ...rest);
      }) as typeof response.end;

      next();
    });
  },
});
