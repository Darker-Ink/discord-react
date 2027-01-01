import type { Guild } from '@discord/core';
import { useOrderedGuilds } from '@/features/guild-list';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useProfileState } from '@/features/profile-form/hooks/useProfileState';

/** The server on the tab for servers: the chosen one, the one that's open behind the settings, or the first. */
export const useEditedServer = (): Guild | undefined => {
  const guilds = useOrderedGuilds();
  const chosenId = useProfileState((state) => state.guildId);
  const { guildId: openId } = useCurrentRoute();

  return guilds.find(({ id }) => id === (chosenId ?? openId)) ?? guilds[0];
};
