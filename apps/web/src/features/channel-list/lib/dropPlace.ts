import { isCategory, isVocal, type Channel } from '@discord/core';
import type { MovePlace } from '@/features/channels';

/** Where a channel would go. Null as its parent is for the channels above the first category, and for categories. */
export interface DropPlace {
  parentId: string | null;
  place: MovePlace;
}

const getParentId = ({ parent_id: parentId }: Channel) => parentId ?? null;

/** Voice channels are always under the others, and categories are only among themselves. */
export const isSameKind = (a: Channel, b: Channel) => isCategory(a) === isCategory(b) && isVocal(a) === isVocal(b);

const placeCategory = (rows: Channel[], dragged: Channel, over: number, isUp: boolean): DropPlace | null => {
  const target = rows[over];

  if (isUp) {
    return isCategory(target) ? { parentId: null, place: { side: 'before', id: target.id } } : null;
  }

  // Only under the last channel of another category, or under an empty one.
  const category = rows.slice(0, over + 1).findLast(isCategory);
  const next = rows[over + 1];

  return category && category.id !== dragged.id && (!next || isCategory(next))
    ? { parentId: null, place: { side: 'after', id: category.id } }
    : null;
};

/** On a category: above it is the end of the one before, and under it is its start. */
const placeAtCategory = (rows: Channel[], dragged: Channel, over: number, isUp: boolean): DropPlace | null => {
  const category = rows[over];
  const neighbor = isUp ? rows[over - 1] : rows[over + 1];

  if (!isUp) {
    const isStart = !neighbor || isCategory(neighbor) || isSameKind(neighbor, dragged) || isVocal(neighbor);

    return isStart ? { parentId: category.id, place: 'first' } : null;
  }

  if (!neighbor) {
    return { parentId: null, place: 'first' };
  }

  if (isCategory(neighbor)) {
    return { parentId: neighbor.id, place: 'last' };
  }

  return isSameKind(neighbor, dragged) || isVocal(dragged) ? { parentId: getParentId(neighbor), place: 'last' } : null;
};

/** Where text and voice channels meet. */
const placeAtOtherKind = (rows: Channel[], dragged: Channel, over: number, isUp: boolean): DropPlace | null => {
  const parentId = getParentId(rows[over]);
  const neighbor = isUp ? rows[over - 1] : rows[over + 1];

  if (isVocal(dragged)) {
    return !isUp && (!neighbor || isCategory(neighbor) || isVocal(neighbor)) ? { parentId, place: 'first' } : null;
  }

  return isUp && (!neighbor || !isVocal(neighbor)) ? { parentId, place: 'last' } : null;
};

/**
 * Where a channel or category goes when it's dropped on a row. It lands above rows that are above it, and under rows
 * that are under it. Null where it can't be.
 */
export const findDropPlace = (rows: Channel[], dragged: Channel, targetId: string): DropPlace | null => {
  const from = rows.findIndex(({ id }) => id === dragged.id);
  const over = rows.findIndex(({ id }) => id === targetId);

  if (from === -1 || over === -1 || from === over) {
    return null;
  }

  const target = rows[over];
  const isUp = over < from;

  if (isCategory(dragged)) {
    return placeCategory(rows, dragged, over, isUp);
  }

  if (isSameKind(target, dragged)) {
    return { parentId: getParentId(target), place: { side: isUp ? 'before' : 'after', id: target.id } };
  }

  return isCategory(target) ? placeAtCategory(rows, dragged, over, isUp) : placeAtOtherKind(rows, dragged, over, isUp);
};
