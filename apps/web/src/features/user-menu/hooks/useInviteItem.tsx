import type { Guild, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { useState } from 'react';
import { useInvitableGuilds } from '@/features/invites/hooks/useInvitableGuilds';
import { inviteUserToGuild } from '@/features/invites/lib/inviteUserToGuild';

/** The item with the servers to invite someone to, other than the one that's open. */
export const useInviteItem = (user: User, guildId: string | null) => {
  const [sentIds, setSentIds] = useState<string[]>([]);
  const guilds = useInvitableGuilds(user, guildId);

  if (guilds.length === 0) {
    return null;
  }

  const invite = (guild: Guild) => {
    setSentIds((ids) => [...ids, guild.id]);
    void inviteUserToGuild(guild, user.id);
  };

  return (
    <MenuItem id="invite-to-server" label={intl.string(t.INVITE_TO_SERVER)}>
      {guilds.map((guild) =>
        sentIds.includes(guild.id) ? (
          <MenuItem key={guild.id} id={guild.id} label={intl.string(t.INVITE_SENT)} disabled />
        ) : (
          <MenuItem key={guild.id} id={guild.id} label={guild.name} action={() => invite(guild)} />
        ),
      )}
    </MenuItem>
  );
};
