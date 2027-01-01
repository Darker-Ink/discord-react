import { createGuildEntry, getEntryGuildIds, type GuildFolder, type GuildListEntry } from './entries';

/** Next to the target, or together with it in a folder. */
export type GuildListPlace = 'before' | 'after' | 'inside';

export interface GuildListTarget {
  id: string;
  place: GuildListPlace;
}

/** Discord's client makes them the same way. */
export const createFolderId = () => String(Math.floor(Math.random() * 2 ** 32));

const createFolder = (id: string, guildIds: string[], name = ''): GuildFolder => {
  return { type: 'folder', id, name, color: null, guildIds };
};

const removeGuild = (entries: GuildListEntry[], guildId: string) => {
  return entries
    .filter(({ id }) => id !== guildId)
    .map((entry) => {
      return entry.type === 'folder' && entry.guildIds.includes(guildId)
        ? { ...entry, guildIds: entry.guildIds.filter((id) => id !== guildId) }
        : entry;
    });
};

const isFilled = (entry: GuildListEntry) => entry.type === 'guild' || entry.guildIds.length > 0;

const insertNextTo = <Item>(items: Item[], index: number, item: Item, place: GuildListPlace) => {
  return items.toSpliced(place === 'before' ? index : index + 1, 0, item);
};

const joinWith = (entry: GuildListEntry, guildId: string, folderId: string): GuildFolder => {
  return entry.type === 'folder'
    ? { ...entry, guildIds: [...entry.guildIds, guildId] }
    : createFolder(folderId, [entry.id, guildId]);
};

/** Whether something can be dropped there. Folders can't be in folders. */
export const canMoveTo = (entries: GuildListEntry[], id: string, target: GuildListTarget) => {
  if (id === target.id) {
    return false;
  }

  const isFolder = entries.some((entry) => entry.type === 'folder' && entry.id === id);
  const isTargetOnTop = entries.some((entry) => entry.id === target.id);

  return isTargetOnTop ? !isFolder || target.place !== 'inside' : !isFolder && target.place !== 'inside';
};

/** For targets that are in a folder. */
const insertInFolder = (entries: GuildListEntry[], guildId: string, { id: targetId, place }: GuildListTarget) => {
  return entries.map((entry) => {
    const index = entry.type === 'folder' ? entry.guildIds.indexOf(targetId) : -1;

    return entry.type === 'folder' && index !== -1
      ? { ...entry, guildIds: insertNextTo(entry.guildIds, index, guildId, place) }
      : entry;
  });
};

const insert = (entries: GuildListEntry[], moved: GuildListEntry, target: GuildListTarget, folderId: string) => {
  const index = entries.findIndex(({ id }) => id === target.id);

  if (index === -1) {
    return insertInFolder(entries, moved.id, target);
  }

  return target.place === 'inside'
    ? entries.with(index, joinWith(entries[index], moved.id, folderId))
    : insertNextTo(entries, index, moved, target.place);
};

/** `folderId` is for the folder that two servers make together. */
export const moveEntry = (
  entries: GuildListEntry[],
  id: string,
  target: GuildListTarget,
  folderId: string,
): GuildListEntry[] => {
  if (!canMoveTo(entries, id, target)) {
    return entries;
  }

  const moved = entries.find((entry) => entry.id === id) ?? createGuildEntry(id);

  // The folder it came from can be the target, so it goes last.
  return insert(removeGuild(entries, id), moved, target, folderId).filter(isFilled);
};

const isFolder = (entry: GuildListEntry, folderId: string): entry is GuildFolder => {
  return entry.type === 'folder' && entry.id === folderId;
};

/** Takes servers out of where they are and puts them in the folder. The ones it had before go after it. */
export const setFolderGuilds = (entries: GuildListEntry[], folderId: string, guildIds: string[]): GuildListEntry[] => {
  return guildIds
    .reduce(removeGuild, entries)
    .flatMap((entry) => {
      return isFolder(entry, folderId) ? [{ ...entry, guildIds }, ...entry.guildIds.map(createGuildEntry)] : entry;
    })
    .filter(isFilled);
};

/** Puts servers together in a new folder, where the first one is. */
export const addFolder = (entries: GuildListEntry[], folderId: string, guildIds: string[], name: string) => {
  const place = entries.findIndex((entry) => getEntryGuildIds(entry).includes(guildIds[0] ?? ''));

  return place === -1
    ? entries
    : setFolderGuilds(entries.toSpliced(place, 0, createFolder(folderId, [], name)), folderId, guildIds);
};

/** Its servers stay, in the same place. */
export const removeFolder = (entries: GuildListEntry[], folderId: string) => {
  return entries.flatMap((entry) => (isFolder(entry, folderId) ? entry.guildIds.map(createGuildEntry) : entry));
};
