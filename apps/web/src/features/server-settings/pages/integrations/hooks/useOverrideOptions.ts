import { getSortedRoles, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ApplicationCommandPermissionType } from 'discord-api-types/v10';
import { useEffect } from 'react';
import { getAllChannelsId, type Override } from '@/features/server-settings/pages/integrations/lib/overrides';
import { findMembers } from '@/features/server-settings/pages/roles/hooks/useRoleMembers';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import { useServerChannels } from './useServerChannels';

interface Option extends Override {
  /** What the search looks through. */
  names: string[];
}

/** While typing. */
const SEARCH_DELAY = 500;

const toOption = (
  type: ApplicationCommandPermissionType,
  id: string,
  names: (string | null | undefined)[],
): Option => ({
  id,
  type,
  permission: true,
  names: names.filter((name) => name !== null && name !== undefined),
});

const find = (options: Option[], query: string) => {
  const exact = options.find(({ id }) => id === query);

  return exact ? [exact] : options.filter(({ names }) => names.some((name) => isFuzzyMatch(query, name)));
};

const useChannelOptions = (guildId: string) => {
  const channels = useServerChannels(guildId);

  const all = toOption(ApplicationCommandPermissionType.Channel, getAllChannelsId(guildId), [
    intl.string(t.INTEGRATIONS_APPLICATION_ALL_CHANNELS),
  ]);

  return [all, ...channels.map(({ id, name }) => toOption(ApplicationCommandPermissionType.Channel, id, [name]))];
};

/** Everyone first, and without the roles of bots. */
const useRoleOptions = (guild: Guild) => {
  const roles = getSortedRoles(guild).filter(({ id, tags }) => id !== guild.id && !tags?.bot_id);

  return [guild.roles[guild.id]!, ...roles].map(({ id, name }) => {
    return toOption(ApplicationCommandPermissionType.Role, id, [name]);
  });
};

const useMemberOptions = (guildId: string) => {
  const members = useClientStore('members', (state) => state.members[guildId]);
  const users = useClientStore('users', (state) => state.users);

  return Object.values(members ?? {}).flatMap(({ user_id: id, nick }) => {
    const user = users[id];

    return user && !user.bot ? [toOption(ApplicationCommandPermissionType.User, id, [user.username, nick])] : [];
  });
};

/** What matches the search. A `#` at the start is for channels, and an `@` leaves out the roles. */
export const useOverrideOptions = (guild: Guild, isForChannels: boolean, query: string): Override[] => {
  const channels = useChannelOptions(guild.id);
  const roles = useRoleOptions(guild);
  const members = useMemberOptions(guild.id);
  const isForMembers = query.startsWith('@');
  const search = query.startsWith(isForChannels ? '#' : '@') ? query.slice(1) : query;

  useEffect(() => {
    if (isForChannels) {
      return;
    }

    const timeout = setTimeout(() => findMembers(guild.id, query), query ? SEARCH_DELAY : 0);

    return () => clearTimeout(timeout);
  }, [guild.id, isForChannels, query]);

  const options = isForChannels
    ? find(channels, search)
    : [...find(isForMembers ? roles.slice(0, 1) : roles, search), ...find(members, search)];

  return options.map(({ id, type, permission }) => ({ id, type, permission }));
};
