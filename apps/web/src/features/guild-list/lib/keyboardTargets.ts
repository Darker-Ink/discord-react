import { canMoveTo, type GuildListEntry, type GuildListTarget } from '@discord/core';

/**
 * Where the keyboard can drop a server or folder, from top to bottom: above and together with each of the others, and at
 * the end. `start` is how many of them are above it.
 */
export const createKeyboardTargets = (
  entries: GuildListEntry[],
  draggedId: string,
  isFolderOpen: (id: string) => boolean,
) => {
  const targets: GuildListTarget[] = [];
  let start = 0;

  const add = (id: string, place: GuildListTarget['place']) => targets.push({ id, place });

  const addItems = (ids: string[], canJoin: boolean, addInside?: (index: number) => void) => {
    ids.forEach((id, index) => {
      if (id === draggedId) {
        start = targets.length;
      }

      // Above the next one is where it already is.
      if (ids[index - 1] !== draggedId) {
        add(id, 'before');
      }

      if (canJoin) {
        add(id, 'inside');
      }

      addInside?.(index);
    });

    const last = ids.at(-1);

    if (last !== undefined) {
      add(last, 'after');
    }
  };

  addItems(
    entries.map(({ id }) => id),
    true,
    (index) => {
      const entry = entries[index];

      if (entry?.type === 'folder' && isFolderOpen(entry.id)) {
        addItems(entry.guildIds, false);
      }
    },
  );

  const isPossible = (target: GuildListTarget) => canMoveTo(entries, draggedId, target);

  return { start: targets.slice(0, start).filter(isPossible).length, targets: targets.filter(isPossible) };
};
