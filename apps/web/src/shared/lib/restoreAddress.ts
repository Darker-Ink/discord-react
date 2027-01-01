import { DIRECT_MESSAGES } from './routes';

const ENCODED = encodeURIComponent(DIRECT_MESSAGES);

/** Cloudflare sends people from /channels/@me to /channels/%40me. */
export const restoreAddress = () => {
  const { pathname, href } = window.location;

  if (pathname.includes(ENCODED)) {
    history.replaceState(history.state, '', href.replace(ENCODED, DIRECT_MESSAGES));
  }
};
