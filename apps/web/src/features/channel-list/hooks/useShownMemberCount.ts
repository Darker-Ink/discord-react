import { layout } from '@discord/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** How many members a server has. Undefined while the user doesn't want to see it. */
export const useShownMemberCount = (guildId: string) => {
  const isShown = layout.use('memberCount');
  const total = useClientStore('memberCounts', ({ guilds }) => guilds[guildId]?.total);

  return isShown ? total : undefined;
};
