import { createGuildEntry, type FolderEntry, type ListEntry } from './entries';

/** Next to the target, or together with it in a folder. */
export type DropPlace = 'before' | 'after' | 'inside';

export interface DropTarget {
  id: string;
  place: DropPlace;
}

const createFolder = (guildIds: string[]): FolderEntry => ({
  type: 'folder',
  id: String(Math.floor(Math.random() * 2 ** 32)),
  name: '',
  color: null,
  guildIds,
});

const removeGuild = (entries: ListEntry[], guildId: string) => {
  return entries
    .filter(({ id }) => id !== guildId)
    .map((entry) => {
      return entry.type === 'folder' && entry.guildIds.includes(guildId)
        ? { ...entry, guildIds: entry.guildIds.filter((id) => id !== guildId) }
        : entry;
    });
};

const isFilled = (entry: ListEntry) => entry.type === 'guild' || entry.guildIds.length > 0;

const insertNextTo = <Item>(items: Item[], index: number, item: Item, place: DropPlace) => {
  return items.toSpliced(place === 'before' ? index : index + 1, 0, item);
};

const joinWith = (entry: ListEntry, guildId: string): FolderEntry => {
  return entry.type === 'folder'
    ? { ...entry, guildIds: [...entry.guildIds, guildId] }
    : createFolder([entry.id, guildId]);
};

/** Whether something can be dropped there. Folders can't be in folders. */
export const canMoveTo = (entries: ListEntry[], id: string, target: DropTarget) => {
  if (id === target.id) {
    return false;
  }

  const isFolder = entries.some((entry) => entry.type === 'folder' && entry.id === id);
  const isTargetOnTop = entries.some((entry) => entry.id === target.id);

  return isTargetOnTop ? !isFolder || target.place !== 'inside' : !isFolder && target.place !== 'inside';
};

/** For targets that are in a folder. */
const insertInFolder = (entries: ListEntry[], guildId: string, { id: targetId, place }: DropTarget) => {
  return entries.map((entry) => {
    const index = entry.type === 'folder' ? entry.guildIds.indexOf(targetId) : -1;

    return entry.type === 'folder' && index !== -1
      ? { ...entry, guildIds: insertNextTo(entry.guildIds, index, guildId, place) }
      : entry;
  });
};

const insert = (entries: ListEntry[], moved: ListEntry, target: DropTarget) => {
  const index = entries.findIndex(({ id }) => id === target.id);

  if (index === -1) {
    return insertInFolder(entries, moved.id, target);
  }

  return target.place === 'inside'
    ? entries.with(index, joinWith(entries[index], moved.id))
    : insertNextTo(entries, index, moved, target.place);
};

export const moveEntry = (entries: ListEntry[], id: string, target: DropTarget): ListEntry[] => {
  if (!canMoveTo(entries, id, target)) {
    return entries;
  }

  const moved = entries.find((entry) => entry.id === id) ?? createGuildEntry(id);

  // The folder it came from can be the target, so it goes last.
  return insert(removeGuild(entries, id), moved, target).filter(isFilled);
};
