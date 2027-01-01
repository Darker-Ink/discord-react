import { isTextBased, isVocal } from '@discord/core';
import { useChannelGroups } from './useChannelGroups';

/** The first text channel of a server that the user can see. */
export const useDefaultChannel = (guildId: string | null | undefined) => {
  return useChannelGroups(guildId ?? null)
    .flatMap(({ channels }) => channels)
    .find((channel) => isTextBased(channel) && !isVocal(channel));
};
