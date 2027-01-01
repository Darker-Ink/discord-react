import { client } from '@/shared/lib/client';
import { connectDomain, connectHandle } from './toolModals';

const WIDTH = 700;
const HEIGHT = 640;

const openWindow = () => {
  const left = Math.round(screen.width / 2 - WIDTH / 2);
  const top = Math.max(0, Math.round(screen.height / 2 - HEIGHT / 2));

  const popup = window.open(
    'about:blank',
    'authorize',
    `scrollbars=yes,resizable=yes,toolbar=no,location=yes,top=${top},left=${left},width=${WIDTH},height=${HEIGHT}`,
  );

  if (popup) {
    // The service's page shouldn't reach this one.
    popup.opener = null;
  }

  return popup;
};

/** Opens the page of a service like Steam where the user connects their account, or asks for what it needs first. */
export const connectService = async (type: string) => {
  if (type === 'domain') {
    await connectDomain.open();

    return;
  }

  if (type === 'bluesky' || type === 'mastodon') {
    await connectHandle.open({ platform: type });

    return;
  }

  // Browsers only allow it right after the click. The desktop app opens the page in the browser instead.
  const popup = window.desktop ? null : openWindow();

  try {
    const url = await client.connections.authorize(type);

    if (popup) {
      popup.location.href = url;
    } else {
      window.open(url, '_blank', 'noopener');
    }
  } catch {
    popup?.close();
  }
};
