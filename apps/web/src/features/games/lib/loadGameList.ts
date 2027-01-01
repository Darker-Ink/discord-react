import type { KnownGame } from '@discord/core';
import { client } from '@/shared/lib/client';

/** All games that Discord can find on a computer. Null when they couldn't be loaded. */
export const loadGameList = () => {
  const { promise, resolve } = Promise.withResolvers<KnownGame[] | null>();
  const worker = new Worker(new URL('./gameList.worker.ts', import.meta.url), { type: 'module' });

  worker.addEventListener('error', () => resolve(null));
  worker.addEventListener('message', ({ data }: MessageEvent<KnownGame[] | null>) => resolve(data));
  worker.postMessage(`${client.endpoints.cdn}/detectables/games.json`);

  return promise.finally(() => worker.terminate());
};
