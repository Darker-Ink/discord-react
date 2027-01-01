import {
  getChannelPermissions,
  groupChannels,
  isVocal,
  isVoiceChannelFull,
  Permissions,
  type Channel,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { getPermissions } from '@/shared/lib/getPermissions';

/** The voice channels that the user can move someone to, themselves too. */
const getTargets = (guildId: string, { id: currentId }: Channel, userId: string) => {
  const { stores, permissions } = client;
  const guild = stores.guilds.getState().guilds[guildId];
  const member = stores.members.getState().members[guildId]?.[userId];
  const isSelf = userId === stores.ownVoice.getState().userId;
  const channels = Object.values(stores.channels.getState().byGuild[guildId] ?? {});

  if (!guild || (!isSelf && !getPermissions(currentId).can(Permissions.MoveMembers))) {
    return [];
  }

  const mayGoTo = (channel: Channel) => {
    const { can } = getPermissions(channel.id);

    if (isSelf) {
      return can(Permissions.Connect);
    }

    const theirs = getChannelPermissions(guild, channel, member, userId);

    return can(Permissions.MoveMembers) && (can(Permissions.Connect) || Boolean(theirs & Permissions.Connect));
  };

  return groupChannels(channels.filter((channel) => permissions.canView(channel)))
    .flatMap((group) => group.channels)
    .filter((channel) => {
      return (
        isVocal(channel) &&
        channel.id !== currentId &&
        mayGoTo(channel) &&
        !isVoiceChannelFull(stores, permissions, channel)
      );
    });
};

/** The item with the voice channels to move someone to. Null when there's none. */
export const renderMoveItem = (guildId: string, channel: Channel, userId: string) => {
  const targets = getTargets(guildId, channel, userId);
  const isSelf = userId === client.stores.ownVoice.getState().userId;

  const move = (channelId: string) => {
    if (isSelf) {
      client.voice.join(guildId, channelId);
    } else {
      void client.voice.moveMember(guildId, userId, channelId).catch(() => undefined);
    }
  };

  return (
    targets.length > 0 && (
      <MenuItem id="voice-move" label={intl.string(t.MOVE_TO)}>
        {targets.map(({ id, name }) => (
          <MenuItem key={id} id={id} label={name ?? ''} action={() => move(id)} />
        ))}
      </MenuItem>
    )
  );
};
