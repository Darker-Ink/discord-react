import type { Channel } from '@discord/core';
import type { DragEvent, KeyboardEvent } from 'react';
import { canMoveIn, moveChannel, type MovePlace } from '@/features/channels';
import { canPickUp, canTakeDrop, getMovableChannels } from '@/features/channel-list/lib/channelRows';
import {
  endChannelDrag,
  getChannelDrag,
  setChannelTarget,
  startChannelDrag,
} from '@/features/channel-list/lib/draggedChannel';
import { findDropPlace } from '@/features/channel-list/lib/dropPlace';
import type { ListItem } from '@/features/channel-list/lib/listItems';
import { isPickUpKey, startKeyboardDrag } from '@/shared/lib/keyboardDrag';

const findRowId = ({ target }: DragEvent | KeyboardEvent) => {
  return (target as Element).closest<HTMLElement>('[data-channel-row]')?.dataset.channelRow;
};

/** What the rows of a list can do. */
export interface ChannelMover {
  canPickUp: (channel: Channel) => boolean;
  canTakeDrop: (channel: Channel) => boolean;
  canMoveIn: (channel: Channel, parentId: string | null) => boolean;
  move: (channel: Channel, place: MovePlace, parentId: string | null) => void;
}

const SERVER_MOVER: ChannelMover = {
  canPickUp,
  canTakeDrop,
  canMoveIn: ({ guild_id: guildId = '' }, parentId) => canMoveIn(guildId, parentId),
  move: moveChannel,
};

/** Lets the user move channels and categories, with the mouse or with Ctrl+D. The props are for what's around the rows. */
export const useChannelDrag = (
  items: ListItem[],
  focusRow: (channelId: string) => void,
  mover: ChannelMover = SERVER_MOVER,
) => {
  const findTarget = (dragged: Channel, targetId: string | undefined) => {
    const rows = getMovableChannels(items);
    const target = rows.find(({ id }) => id === targetId);
    const place = target && mover.canTakeDrop(target) ? findDropPlace(rows, dragged, target.id) : null;

    if (!target || !place || !mover.canMoveIn(dragged, place.parentId)) {
      return null;
    }

    const isAbove = rows.indexOf(target) < rows.findIndex(({ id }) => id === dragged.id);

    return { ...place, id: target.id, side: isAbove ? ('before' as const) : ('after' as const) };
  };

  const drop = () => {
    const { dragged, target } = getChannelDrag();

    if (dragged && target) {
      mover.move(dragged, target.place, target.parentId);
    }
  };

  const findDragged = (event: DragEvent | KeyboardEvent) => {
    const id = findRowId(event);

    return getMovableChannels(items).find((channel) => channel.id === id);
  };

  const pickUp = (dragged: Channel) => {
    const targets = getMovableChannels(items).flatMap(({ id }) => findTarget(dragged, id) ?? []);

    startChannelDrag(dragged);

    startKeyboardDrag({
      name: dragged.name ?? '',
      targets,
      start: targets.filter(({ side }) => side === 'before').length,

      getTargetName: ({ id }) => getMovableChannels(items).find((channel) => channel.id === id)?.name ?? '',

      onHover: (target) => {
        setChannelTarget(target);
        focusRow(target.id);
      },

      onDrop: drop,

      onEnd: () => {
        endChannelDrag();
        focusRow(dragged.id);
      },
    });
  };

  return {
    onDragStart: (event: DragEvent) => {
      const dragged = findDragged(event);

      // People in voice channels are dragged too, with their own handlers.
      if (!dragged || event.target !== (event.target as Element).closest('[data-channel-row]')) {
        return;
      }

      if (!mover.canPickUp(dragged)) {
        event.preventDefault();

        return;
      }

      event.dataTransfer.effectAllowed = 'move';
      startChannelDrag(dragged);

      // The row can be gone by the end, when the list scrolled. There are no pointer events during a drag.
      window.addEventListener('pointermove', endChannelDrag, { once: true });
    },

    onDragOver: (event: DragEvent) => {
      const { dragged } = getChannelDrag();

      if (!dragged) {
        return;
      }

      setChannelTarget(findTarget(dragged, findRowId(event)));

      if (getChannelDrag().target) {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
      }
    },

    onDragLeave: ({ currentTarget, relatedTarget }: DragEvent) => {
      if (!currentTarget.contains(relatedTarget as Node | null)) {
        setChannelTarget(null);
      }
    },

    onDrop: (event: DragEvent) => {
      if (getChannelDrag().dragged) {
        event.preventDefault();
        drop();
        endChannelDrag();
      }
    },

    onDragEnd: endChannelDrag,

    /** Ctrl+D, and then the arrow keys. */
    onKeyDown: (event: KeyboardEvent) => {
      const dragged = isPickUpKey(event) ? findDragged(event) : undefined;

      if (dragged) {
        event.preventDefault();

        if (mover.canPickUp(dragged)) {
          pickUp(dragged);
        }
      }
    },
  };
};
