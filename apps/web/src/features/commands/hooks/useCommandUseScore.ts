import { getCommandUseKey, rankUses, type Command } from '@discord/core';
import type { ApplicationCommand } from 'discord-mana';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** How much the user used a command lately. */
export const useCommandUseScore = () => {
  const frecency = useClientStore('userSettings', (state) => state.frecency);

  return useMemo(() => {
    const scores = new Map(rankUses(frecency, 'command').map(({ key, score }) => [key, score]));

    return ({ id, guildId }: ApplicationCommand) => {
      return scores.get(getCommandUseKey({ id, guild_id: guildId } as Command)) ?? 0;
    };
  }, [frecency]);
};
