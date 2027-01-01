import { handle } from '@desktop/ipc';
import { TOKEN_CHANNELS } from './channels';
import { createTokenStore } from './createTokenStore';

/** Call this once the app is ready. */
export const serveTokenStore = () => {
  const store = createTokenStore();

  handle(TOKEN_CHANNELS.load, store.load);
  handle(TOKEN_CHANNELS.save, (token) => store.save(String(token)));
  handle(TOKEN_CHANNELS.clear, store.clear);
};
