import { canMoveTo, type GuildListPlace } from '@discord-react/core';
import type { DragEvent } from 'react';
import { endDrag, getDrag, setDropTarget, startDrag } from '@/features/guild-list/lib/dragStore';
import { client } from '@/shared/lib/client';

/** The part of a row at its top and at its bottom that drops next to it instead of on it. */
const EDGE = 0.25;

const findRow = ({ target }: DragEvent) => (target as Element).closest<HTMLElement>('[data-entry-id]');

/** The first one that's possible is used. */
const getPlaces = (row: HTMLElement, pointerY: number): GuildListPlace[] => {
  const { top, height } = row.getBoundingClientRect();
  const position = (pointerY - top) / height;
  const edge = position < 0.5 ? 'before' : 'after';

  // After an open folder would be under its servers.
  const isInside = row.dataset.open ? edge === 'after' : position > EDGE && position < 1 - EDGE;

  return isInside ? ['inside', edge] : [edge];
};

const findTarget = (row: HTMLElement, pointerY: number, draggedId: string) => {
  const entries = client.stores.guildList.getState().entries;
  const targets = getPlaces(row, pointerY).map((place) => ({ id: row.dataset.entryId!, place }));

  return targets.find((target) => canMoveTo(entries, draggedId, target)) ?? null;
};

/** Handlers for the element around the rows. The rows only need `data-entry-id` and something draggable. */
export const dragHandlers = {
  onDragStart: (event: DragEvent) => {
    const id = findRow(event)?.dataset.entryId;

    if (id) {
      event.dataTransfer.effectAllowed = 'move';
      startDrag(id);
    }
  },

  onDragOver: (event: DragEvent) => {
    const { draggedId } = getDrag();
    const row = findRow(event);

    if (!draggedId) {
      return;
    }

    // Between two rows the last target stays.
    if (row) {
      setDropTarget(findTarget(row, event.clientY, draggedId));
    }

    if (getDrag().target) {
      event.preventDefault();
    }
  },

  onDragLeave: ({ currentTarget, relatedTarget }: DragEvent) => {
    if (!currentTarget.contains(relatedTarget as Node | null)) {
      setDropTarget(null);
    }
  },

  onDrop: (event: DragEvent) => {
    const { draggedId, target } = getDrag();

    event.preventDefault();
    endDrag();

    if (draggedId && target) {
      client.guildList.move(draggedId, target);
    }
  },

  onDragEnd: endDrag,
};
