import { navigate } from 'wouter/use-browser-location';
import { getChannelPath } from '@/shared/lib/routes';

/** Takes the place of the channel in the address. */
export const ONBOARDING_PAGE = 'onboarding';

export const openOnboarding = (guildId: string) => navigate(getChannelPath(guildId, ONBOARDING_PAGE));
