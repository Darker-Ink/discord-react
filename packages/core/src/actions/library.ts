import { LibraryFlags, ME, Routes } from '@core/constants';
import type { LibraryEntry } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

/** The games that the user owns on Discord. The web client only loads them in the desktop app. */
export const createLibraryActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  const load = createLoader<LibraryEntry[]>(context, {
    get: () => stores.library.getState().library,
    set: (_key, library) => dispatcher.dispatch('LIBRARY_CHANGE', { library }),

    request: () => {
      return rest.get(Routes.me.library, { query: { country_code: stores.account.getState().countryCode } });
    },
  });

  const setFlag = async ({ application, branch_id: branchId, flags }: LibraryEntry, flag: number, isOn: boolean) => {
    const entry = await rest.patch<LibraryEntry>(Routes.me.libraryEntry(application.id, branchId), {
      body: { flags: isOn ? flags | flag : flags & ~flag },
    });

    dispatcher.dispatch('LIBRARY_APPLICATION_UPDATE', entry);
  };

  return {
    load: (options?: { force?: boolean }) => load(ME, options),

    /** Takes a game out of the library, or puts it back. */
    setHidden: (entry: LibraryEntry, isHidden: boolean) => setFlag(entry, LibraryFlags.Hidden, isHidden),

    /** Others don't see that the user plays a private one. */
    setPrivate: (entry: LibraryEntry, isPrivate: boolean) => setFlag(entry, LibraryFlags.Private, isPrivate),
  };
};
