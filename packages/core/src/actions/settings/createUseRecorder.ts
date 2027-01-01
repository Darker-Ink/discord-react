import { HOUR, MINUTE, SECOND } from '@core/constants';
import { addUses, getUseKind, USE_KINDS, type Use, type UseKind } from '@core/userSettings';
import type { ActionContext } from '@core/actions/context';
import type { SettingsEditor } from './createSettingsEditor';

/** They change all the time and nobody waits for them. Another change that's saved takes them with it. */
const getSaveDelay = () => 2 * HOUR + Math.random() * 10 * MINUTE;

/** For what's left from the last time the app was open. */
const getStartDelay = () => Math.random() * 10 * SECOND;

/** Counts what the user picks. What isn't saved yet is kept in the storage until the app opens again. */
export const createUseRecorder = ({ dispatcher, stores, storage }: ActionContext, { edit }: SettingsEditor) => {
  /** What isn't saved yet, and the edit it's in. */
  const pending = new Map<UseKind, { uses: Use[]; editId: number }>();

  let lastTime = 0;

  const getStorageKey = () => `discord-core:uses:${stores.currentUser.getState().user?.id}`;

  const store = () => {
    const uses = Object.fromEntries(Array.from(pending, ([kind, entry]) => [kind, entry.uses]));

    if (pending.size > 0) {
      storage?.setItem(getStorageKey(), JSON.stringify(uses));
    } else {
      storage?.removeItem(getStorageKey());
    }
  };

  const readStored = (): Partial<Record<UseKind, Use[]>> => {
    try {
      return JSON.parse(storage?.getItem(getStorageKey()) ?? '{}');
    } catch {
      return {};
    }
  };

  /** All uses of a kind are one edit, or there would be hundreds of them to apply again. */
  const add = (kind: UseKind, added: Use[], delay: number) => {
    const previous = pending.get(kind);
    const uses = [...(previous?.uses ?? []), ...added];

    const editId = edit('frecency', getUseKind(kind).section, (section) => addUses(section, kind, uses), {
      delay,
      replaces: previous?.editId,
    });

    pending.set(kind, { uses, editId });
  };

  stores.userSettings.subscribe(({ edits }, { edits: previous }) => {
    if (edits === previous || pending.size === 0) {
      return;
    }

    const ids = new Set(edits.map(({ id }) => id));
    const saved = Array.from(pending).filter(([, { editId }]) => !ids.has(editId));

    // After a logout the edits are gone too, but not saved.
    if (saved.length > 0 && stores.currentUser.getState().user) {
      saved.forEach(([kind]) => pending.delete(kind));
      store();
    }
  });

  dispatcher.subscribe('READY', () => {
    if (pending.size > 0) {
      return;
    }

    const stored = readStored();

    for (const kind of USE_KINDS) {
      const uses = stored[kind];

      if (uses?.length) {
        add(kind, uses, getStartDelay());
      }
    }
  });

  dispatcher.subscribe('LOGOUT', () => pending.clear());

  /** Call it when the user sends, plays or opens something. The same key can be in it more than once. */
  return (kind: UseKind, ...keys: string[]) => {
    const uses = keys.map((key) => {
      // No two have the same time, so it's known which ones are counted already.
      lastTime = Math.max(Date.now(), lastTime + 1);

      return { key, time: lastTime };
    });

    if (uses.length > 0) {
      add(kind, uses, getSaveDelay());
      store();
    }
  };
};
