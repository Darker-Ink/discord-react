import { isTwoWayPlatform, openTwoWayLink } from '@/features/two-way-link';
import { client } from '@/shared/lib/client';
import { openServicePage } from '@/shared/lib/openServicePage';
import { connectDomain, connectHandle } from './toolModals';

/** Opens the page of a service like Steam where the user connects their account, or asks for what it needs first. */
export const connectService = async (type: string) => {
  if (type === 'domain') {
    await connectDomain.open();
  } else if (type === 'bluesky' || type === 'mastodon') {
    await connectHandle.open({ platform: type });
  } else if (isTwoWayPlatform(type)) {
    await openTwoWayLink(type);
  } else {
    // The window is closed again when it fails, like in Discord.
    await openServicePage(() => client.connections.authorize(type)).catch(() => undefined);
  }
};
