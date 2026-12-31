import type { UserSettings } from '@discord-react/core';

export interface GuildEntry {
  type: 'guild';
  id: string;
}

export interface FolderEntry {
  type: 'folder';
  id: string;

  /** Empty when it's called after its servers. */
  name: string;

  /** Null for the default one. */
  color: number | null;

  guildIds: string[];
}

export type ListEntry = GuildEntry | FolderEntry;

type SavedFolders = UserSettings['guildFolders'];

type SavedFolder = NonNullable<SavedFolders>['folders'][number];

export const createGuildEntry = (id: string): GuildEntry => ({ type: 'guild', id });

export const getEntryGuildIds = (entry: ListEntry) => (entry.type === 'folder' ? entry.guildIds : [entry.id]);

/** Servers outside of a folder are saved as a folder without an id. */
const toEntries = ({ id, name, color, guildIds }: SavedFolder): ListEntry[] => {
  const ids = guildIds.map(String);

  if (!id) {
    return ids.map(createGuildEntry);
  }

  return [
    {
      type: 'folder',
      id: String(id.value),
      name: name?.value ?? '',
      color: color ? Number(color.value) : null,
      guildIds: ids,
    },
  ];
};

const readSaved = (saved: SavedFolders): ListEntry[] => {
  // Accounts that never had a folder can have only the positions.
  if (!saved?.folders.length) {
    return saved?.guildPositions.map((id) => createGuildEntry(String(id))) ?? [];
  }

  return saved.folders.flatMap(toEntries);
};

/** The server list in the user's order. `guildIds` are the servers they're in, newest first. */
export const createEntries = (saved: SavedFolders, guildIds: string[]): ListEntry[] => {
  // Each server is only shown once, and not at all after leaving it.
  const missing = new Set(guildIds);
  const take = (id: string) => missing.delete(id);

  const known = readSaved(saved).flatMap((entry): ListEntry[] => {
    if (entry.type === 'guild') {
      return take(entry.id) ? [entry] : [];
    }

    const kept = entry.guildIds.filter(take);

    return kept.length > 0 ? [{ ...entry, guildIds: kept }] : [];
  });

  return [...Array.from(missing, createGuildEntry), ...known];
};

export const toSavedFolders = (entries: ListEntry[], previous: SavedFolders): NonNullable<SavedFolders> => ({
  guildPositions: previous?.guildPositions ?? [],

  folders: entries.map((entry) => {
    const guildIds = getEntryGuildIds(entry).map(BigInt);

    if (entry.type === 'guild') {
      return { guildIds };
    }

    return {
      guildIds,
      id: { value: BigInt(entry.id) },
      name: entry.name ? { value: entry.name } : undefined,
      color: entry.color === null ? undefined : { value: BigInt(entry.color) },
    };
  }),
});
