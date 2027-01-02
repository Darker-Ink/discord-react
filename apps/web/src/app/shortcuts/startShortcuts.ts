import { isModalOpen, MEDIA_VIEWER_MODAL_KEY } from 'discord-mana';
import { isQuickSwitcherOpen } from '@/features/account';
import { watchWindows } from '@/features/popout-windows';
import { client } from '@/shared/lib/client';
import { findShortcut } from './lib/findShortcut';
import { SHORTCUTS } from './shortcuts';

/** These have keys of their own for everything. */
const isBlocked = () => isQuickSwitcherOpen() || isModalOpen(MEDIA_VIEWER_MODAL_KEY);

const createHandler = (isFirst: boolean) => (event: KeyboardEvent) => {
  const found = event.defaultPrevented || event.isComposing ? undefined : findShortcut(event);
  const shortcut = found && SHORTCUTS[found.id];

  if (
    !shortcut ||
    (shortcut.isFirst ?? false) !== isFirst ||
    isBlocked() ||
    !client.stores.session.getState().isReady
  ) {
    return;
  }

  if (event.view !== window && !shortcut.isForPopouts) {
    return;
  }

  // While it's held the browser doesn't get it either.
  if ((event.repeat && !shortcut.canRepeat) || shortcut.run(event, found.keys) !== false) {
    event.preventDefault();

    if (isFirst) {
      event.stopPropagation();
    }
  }
};

/** Everything in `SHORTCUT_KEYS`. Call it once. The user's own keybinds come first. */
export const startShortcuts = () =>
  watchWindows((view, signal) => {
    view.addEventListener('keydown', createHandler(true), { signal, capture: true });
    view.addEventListener('keydown', createHandler(false), { signal });
  });
