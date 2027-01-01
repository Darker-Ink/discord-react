import { Permissions, type Channel } from '@discord/core';
import type { DragEvent } from 'react';
import { dragOver, endDrag, getDragged, useIsDraggedOver } from '@/features/channel-list/lib/draggedUser';
import { client } from '@/shared/lib/client';
import { getPermissions } from '@/shared/lib/getPermissions';

/** One more fits in than the limit for videos, because whoever moves people may fill the last place. */
const hasPlace = ({ id, guild_id: guildId = '' }: Channel) => {
  const limit = client.stores.guilds.getState().guilds[guildId]?.max_video_channel_users ?? -1;
  const people = client.stores.voiceParticipants.getState().participants[guildId]?.[id] ?? [];
  const hasVideo = people.some(({ state }) => state.self_video);

  return !hasVideo || limit <= 0 || people.length <= limit;
};

/** Takes people who are dragged here from another voice channel. Put the props on each of the channel's rows. */
export const useUserDrop = (channel: Channel) => {
  const isOver = useIsDraggedOver(channel.id);

  const canDrop = () => {
    const { can } = getPermissions(channel.id);

    return (
      getDragged()?.guildId === channel.guild_id &&
      can(Permissions.MoveMembers | Permissions.Connect) &&
      hasPlace(channel)
    );
  };

  return {
    isOver,

    dropProps: {
      onDragOver: (event: DragEvent) => {
        if (canDrop()) {
          event.preventDefault();
          dragOver(channel.id);
        }
      },

      onDragLeave: ({ currentTarget, relatedTarget }: DragEvent) => {
        const isStillInside = relatedTarget instanceof Node && currentTarget.contains(relatedTarget);

        // The mouse may be over another channel by now.
        if (!isStillInside && getDragged()?.overChannelId === channel.id) {
          dragOver(null);
        }
      },

      onDrop: (event: DragEvent) => {
        const dragged = getDragged();

        event.preventDefault();

        if (dragged && canDrop() && dragged.fromChannelId !== channel.id) {
          void client.voice.moveMember(dragged.guildId, dragged.userId, channel.id).catch(() => undefined);
        }

        endDrag();
      },
    },
  };
};
