import type { Guild } from '@discord/core';
import { navigate } from 'wouter/use-browser-location';
import { BROWSER_PAGE, CUSTOMIZE_PAGE, isCommunity } from '@/features/channel-browser/lib/pages';
import { openLinkedRoles } from '@/features/linked-roles';
import { ONBOARDING_PAGE } from '@/features/onboarding/lib/onboardingPage';
import { hasServerGuide } from '@/features/server-guide/lib/guideAccess';
import { SERVER_GUIDE_PAGE } from '@/features/server-guide/lib/guidePage';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';
import { getChannelPath } from '@/shared/lib/routes';

const needsAnswers = (guild: Guild) => {
  return client.stores.onboarding.getState().onboarding[guild.id]?.status === 'ready';
};

/** The pages that take the place of a channel in the address, and who can open them. */
const PAGES: Record<string, ((guild: Guild) => boolean) | undefined> = {
  [SERVER_GUIDE_PAGE]: hasServerGuide,
  [BROWSER_PAGE]: isCommunity,
  [CUSTOMIZE_PAGE]: isCommunity,
  [ONBOARDING_PAGE]: needsAnswers,
};

/** The names of pages in text, like `<id:guide>`. */
const NAMES: Record<string, string | undefined> = {
  home: SERVER_GUIDE_PAGE,
  guide: SERVER_GUIDE_PAGE,
  browse: BROWSER_PAGE,
  customize: CUSTOMIZE_PAGE,
};

export const GUILD_PAGES = Object.keys(PAGES);

export const isGuildPage = (page: string) => page in PAGES;

export const canOpenPage = (guildId: string | null, page: string) => {
  const guild = getGuild(guildId);

  return guild !== undefined && PAGES[page]?.(guild) === true;
};

/** `itemId` is for linked roles: the one that the text is about. */
export const openNamedPage = (guildId: string | null, name: string, itemId: string | null = null) => {
  const guild = getGuild(guildId);

  if (guild && name === 'linked-roles') {
    openLinkedRoles(guild, itemId);

    return;
  }

  const page = NAMES[name];

  if (guild && page && isCommunity(guild)) {
    navigate(getChannelPath(guild.id, page));
  }
};
