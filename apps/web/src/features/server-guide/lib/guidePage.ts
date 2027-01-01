import { navigate } from 'wouter/use-browser-location';
import { getChannelPath } from '@/shared/lib/routes';

/** Takes the place of the channel in the address. */
export const SERVER_GUIDE_PAGE = '@home';

export const openServerGuide = (guildId: string) => navigate(getChannelPath(guildId, SERVER_GUIDE_PAGE));
