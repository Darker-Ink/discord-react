import { useClientStore } from '@/shared/hooks/useClientStore';

/** The template of a server. There's at most one. */
export const useGuildTemplate = (guildId: string) => {
  return useClientStore('guildTemplates', ({ templates }) => {
    return Object.values(templates).find(({ value }) => value?.source_guild_id === guildId)?.value;
  });
};
