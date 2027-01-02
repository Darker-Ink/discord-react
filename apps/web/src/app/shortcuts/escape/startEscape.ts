import { hasAnyModalOpen } from 'discord-mana';
import { getPopoutChannelId, watchWindows } from '@/features/popout-windows';
import { hasLayer } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { findEscapeTarget } from '@/shared/lib/escapeTargets';
import { OVERLAYS } from '@/shared/lib/overlays';
import { getOpenChannelId } from '@/shared/lib/routes';
import { readChannel } from './readChannel';

const isEscape = ({ key, altKey, ctrlKey, metaKey, shiftKey, isComposing }: KeyboardEvent) => {
  const isPressed = (key === 'Escape' && !shiftKey) || (key === 'PageDown' && shiftKey);

  return isPressed && !altKey && !ctrlKey && !metaKey && !isComposing;
};

/** What's open and closes itself. */
const isUsed = ({ document }: Window) =>
  hasAnyModalOpen() || hasLayer() || document.fullscreenElement !== null || document.querySelector(OVERLAYS) !== null;

const onKeyDown = (view: Window) => (event: KeyboardEvent) => {
  if (!isEscape(event) || !client.stores.session.getState().isReady) {
    return;
  }

  const target = findEscapeTarget(view, isUsed(view));

  if (target) {
    event.preventDefault();
    event.stopPropagation();
    target.close();

    return;
  }

  const channelId = view === window ? getOpenChannelId() : getPopoutChannelId(view);

  if (!isUsed(view) && channelId && !event.repeat) {
    readChannel(channelId);
  }
};

/** Escape, and Shift with Page Down. Call it once. */
export const startEscape = () =>
  watchWindows((view, signal) => {
    // Before anything closes, because after that it's too late to know.
    view.addEventListener('keydown', onKeyDown(view), { signal, capture: true });
  });
