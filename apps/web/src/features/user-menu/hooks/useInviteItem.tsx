import { isBlockedOrIgnored, Permissions, type Guild, type User } from '@discord-react/core';
import { MenuItem } from 'discord-mana';
import { useState } from 'react';
import { inviteUserToGuild } from '@/features/invites/lib/inviteUserToGuild';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { useCurrentUser } from '@/shared/hooks/useEntities';

const byName = (a: Guild, b: Guild) => a.name.localeCompare(b.name);

/** The item with the servers to invite someone to, other than the one that's open. */
export const useInviteItem = (user: User, guildId: string | null) => {
  const [sentIds, setSentIds] = useState<string[]>([]);
  const currentUserId = useCurrentUser()?.id ?? '';
  const isUnwanted = useClientStore('relationships', (state) => isBlockedOrIgnored(state, user.id));
  const guilds = useClientStore('guilds', (state) => state.guilds);

  const canInvite = (guild: Guild) => {
    return client.permissions.canInGuild(guild.id, Permissions.CreateInstantInvite) || Boolean(guild.vanity_url_code);
  };

  const options = Object.values(guilds)
    .filter((guild) => guild.id !== guildId && canInvite(guild))
    .toSorted(byName);

  if (user.id === currentUserId || user.bot || isUnwanted || options.length === 0) {
    return null;
  }

  const invite = (guild: Guild) => {
    setSentIds((ids) => [...ids, guild.id]);
    void inviteUserToGuild(guild, user.id);
  };

  return (
    <MenuItem id="invite-to-server" label="Invite to Server">
      {options.map((guild) =>
        sentIds.includes(guild.id) ? (
          <MenuItem key={guild.id} id={guild.id} label="Invite Sent" disabled />
        ) : (
          <MenuItem key={guild.id} id={guild.id} label={guild.name} action={() => invite(guild)} />
        ),
      )}
    </MenuItem>
  );
};
