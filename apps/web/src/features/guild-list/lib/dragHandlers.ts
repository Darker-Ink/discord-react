import { canMoveTo, type GuildListPlace, type GuildListTarget } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { DragEvent, KeyboardEvent } from 'react';
import { endDrag, getDrag, setDropTarget, startDrag } from '@/features/guild-list/lib/dragStore';
import { client } from '@/shared/lib/client';
import { isPickUpKey, startKeyboardDrag } from '@/shared/lib/keyboardDrag';
import { getFolderName } from './folderNames';
import { createKeyboardTargets } from './keyboardTargets';
import { isFolderOpen } from './openFolders';

/** The part of a row at its top and at its bottom that drops next to it instead of on it. */
const EDGE = 0.25;

const getEntries = () => client.stores.guildList.getState().entries;

const findRow = ({ target }: DragEvent | KeyboardEvent) => (target as Element).closest<HTMLElement>('[data-entry-id]');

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
  const entries = getEntries();
  const targets = getPlaces(row, pointerY).map((place) => ({ id: row.dataset.entryId!, place }));

  return targets.find((target) => canMoveTo(entries, draggedId, target)) ?? null;
};

const getEntryName = (id: string) => {
  const { guilds } = client.stores.guilds.getState();
  const folder = getEntries().find((entry) => entry.type === 'folder' && entry.id === id);

  return folder?.type === 'folder' ? getFolderName(folder, guilds) : (guilds[id]?.name ?? '');
};

const getTargetName = ({ id, place }: GuildListTarget) => {
  return place === 'inside'
    ? intl.formatToPlainString(t.DND_DROP_COMBINE, { itemName: getEntryName(id) })
    : intl.formatToPlainString(t.DND_DROP_ABOVE, {
        itemName: place === 'after' ? intl.string(t.DND_END_OF_LIST) : getEntryName(id),
      });
};

/** Every server and folder has one thing in it that can have the focus. */
const focusRow = (list: Element, id: string) => {
  const row = list.querySelector(`[data-entry-id="${id}"]`);

  row?.querySelector<HTMLElement>('[data-list-item-id]')?.focus();
  row?.scrollIntoView({ block: 'nearest' });
};

const pickUp = (list: Element, draggedId: string) => {
  startDrag(draggedId);

  startKeyboardDrag({
    ...createKeyboardTargets(getEntries(), draggedId, isFolderOpen),
    name: getEntryName(draggedId),
    getTargetName,

    onHover: (target) => {
      setDropTarget(target);
      focusRow(list, target.id);
    },

    onDrop: (target) => client.guildList.move(draggedId, target),

    onEnd: () => {
      endDrag();

      // After the list has its new order.
      requestAnimationFrame(() => focusRow(list, draggedId));
    },
  });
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

  /** Ctrl+D, and then the arrow keys. */
  onKeyDown: (event: KeyboardEvent) => {
    const id = findRow(event)?.dataset.entryId;

    if (id && isPickUpKey(event)) {
      event.preventDefault();
      pickUp(event.currentTarget, id);
    }
  },
};
