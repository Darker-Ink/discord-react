import { Permissions, type Channel } from '@discord-react/core';
import { showToast } from 'discord-mana';
import type { APIOverwrite } from 'discord-api-types/v10';
import { channelModals } from '@/features/channels/modals';
import { canInGuild, getChannel, getGuild, getGuildChannelGroups } from '@/shared/lib/guildData';
import { request } from '@/shared/lib/request';
import { errorMessage } from '@/features/modals';
import { createMoves, type ChannelMove, type MovePlace } from './channelMoves';

const saveMoves = async (guildId: string, moves: ChannelMove[]) => {
  try {
    await request('PATCH', `/guilds/${guildId}/channels`, { body: moves });
  } catch (error) {
    showToast({ text: errorMessage(error), variant: 'critical' });
  }
};

const describeOverwrites = (overwrites: APIOverwrite[] = []) => {
  return overwrites
    .filter(({ allow, deny }) => allow !== '0' || deny !== '0')
    .map(({ id, allow, deny }) => `${id}:${allow}:${deny}`)
    .sort()
    .join();
};

const hasSamePermissions = (a: Channel, b: Channel) => {
  return describeOverwrites(a.permission_overwrites) === describeOverwrites(b.permission_overwrites);
};

/** Channels that followed their old category can follow the new one too. */
const shouldAskToSync = (channel: Channel, category: Channel) => {
  const guild = getGuild(channel.guild_id);
  const canEdit = guild && [channel, category].every((item) => canInGuild(guild, Permissions.ManageRoles, item));
  const parent = getChannel(channel.parent_id);

  return canEdit && !hasSamePermissions(channel, category) && (!parent || hasSamePermissions(channel, parent));
};

/** Moves a channel or category to the start or end of a category, or of the list. */
export const moveChannel = (channel: Channel, place: MovePlace, parentId = channel.parent_id ?? null) => {
  const guildId = channel.guild_id ?? '';
  const moves = createMoves(getGuildChannelGroups(guildId), channel, { parentId, place });
  const category = parentId === (channel.parent_id ?? null) ? undefined : getChannel(parentId);

  if (moves.length === 0) {
    return;
  }

  if (!category || !shouldAskToSync(channel, category)) {
    void saveMoves(guildId, moves);

    return;
  }

  void channelModals.syncPermissions.open({
    channel,
    category,
    onKeep: () => void saveMoves(guildId, moves),

    onSync: () => {
      return saveMoves(
        guildId,
        moves.map((move) => (move.id === channel.id ? { ...move, lock_permissions: true } : move)),
      );
    },
  });
};
