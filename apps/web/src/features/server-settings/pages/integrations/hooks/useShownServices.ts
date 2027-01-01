import { GuildFeature, hasGuildFeature, Permissions, type Guild } from '@discord/core';
import type { IntegrationGroups } from '@/features/server-settings/pages/integrations/lib/groupIntegrations';
import type { ServiceType } from '@/features/server-settings/pages/integrations/lib/services';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

const TYPES: ServiceType[] = ['twitch', 'youtube'];

/** Communities are asked to connect the ones that the user hasn't connected. Otherwise only the ones in use show. */
export const useShownServices = (guild: Guild, groups: IntegrationGroups, isWholeServer: boolean) => {
  const connectedTypes = useClientStore('account', ({ connections }) => connections.map(({ type }): string => type));
  const canManage = useGuildPermissions(guild.id).can(Permissions.ManageGuild);

  return TYPES.filter((type) => {
    const isOffered = hasGuildFeature(guild, GuildFeature.Community) && !connectedTypes.includes(type);

    return isWholeServer && canManage && (groups[type].length > 0 || isOffered);
  });
};
