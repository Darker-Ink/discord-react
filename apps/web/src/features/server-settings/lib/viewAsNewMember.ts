import { navigate } from 'wouter/use-browser-location';
import { openOnboarding } from '@/features/onboarding';
import { hasServerGuide, SERVER_GUIDE_PAGE } from '@/features/server-guide';
import { closeLayer } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';
import { getChannelPath } from '@/shared/lib/routes';
import { waitForState } from '@/shared/lib/waitForState';

const { onboarding, viewedRoles } = client.stores;

const getStatus = (guildId: string) => onboarding.getState().onboarding[guildId]?.status;
const isLooking = (guildId: string) => Boolean(viewedRoles.getState().newMembers[guildId]);

/** From the settings, which it closes. Shows the questions and then the server, like to someone who just joined. */
export const viewAsNewMember = async (guildId: string) => {
  closeLayer();
  await client.onboarding.startLooking(guildId);

  if (getStatus(guildId) === 'ready') {
    openOnboarding(guildId);
    await waitForState(onboarding, () => getStatus(guildId) !== 'ready');
  }

  const guild = getGuild(guildId);

  // Going back to the settings ends it too.
  if (guild && isLooking(guildId)) {
    navigate(getChannelPath(guildId, hasServerGuide(guild) ? SERVER_GUIDE_PAGE : null));
  }
};
