import type { Channel } from '@discord/core';
import type { DragEvent, KeyboardEvent } from 'react';
import { canMoveIn, moveChannel } from '@/features/channels';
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

/** Lets the user move channels and categories, with the mouse or with Ctrl+D. The props are for what's around the rows. */
export const useChannelDrag = (items: ListItem[], focusRow: (channelId: string) => void) => {
  const findTarget = (dragged: Channel, targetId: string | undefined) => {
    const rows = getMovableChannels(items);
    const target = rows.find(({ id }) => id === targetId);
    const place = target && canTakeDrop(target) ? findDropPlace(rows, dragged, target.id) : null;

    if (!target || !place || !canMoveIn(dragged.guild_id ?? '', place.parentId)) {
      return null;
    }

    const isAbove = rows.indexOf(target) < rows.findIndex(({ id }) => id === dragged.id);

    return { ...place, id: target.id, side: isAbove ? ('before' as const) : ('after' as const) };
  };

  const drop = () => {
    const { dragged, target } = getChannelDrag();

    if (dragged && target) {
      moveChannel(dragged, target.place, target.parentId);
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

      if (!canPickUp(dragged)) {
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

        if (canPickUp(dragged)) {
          pickUp(dragged);
        }
      }
    },
  };
};
