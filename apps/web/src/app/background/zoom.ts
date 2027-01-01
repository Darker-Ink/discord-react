import { accessibility, ZOOM_LEVELS } from '@discord/settings';
import { isMac } from 'discord-mana';

const change = (steps: number) => {
  const index = ZOOM_LEVELS.indexOf(accessibility.get('zoom')) + steps;

  accessibility.set('zoom', ZOOM_LEVELS[Math.min(Math.max(index, 0), ZOOM_LEVELS.length - 1)]);
};

/** By the letter on the key, which isn't in the same place on every keyboard. */
const ACTIONS: Record<string, () => void> = {
  '+': () => change(1),
  '=': () => change(1),
  '-': () => change(-1),
  '0': () => accessibility.reset('zoom'),
};

const onKeyDown = (event: KeyboardEvent) => {
  const isMod = isMac() ? event.metaKey : event.ctrlKey;
  const action = isMod && !event.altKey && ACTIONS[event.key];

  if (action) {
    // The window has a zoom of its own for these, which the setting wouldn't know of.
    event.preventDefault();
    action();
  }
};

/** Only in the desktop app, because browsers have their own. Call it once. */
export const startZoom = () => {
  const { desktop } = window;

  if (!desktop) {
    return;
  }

  const update = () => desktop.window.setZoom(accessibility.get('zoom'));

  update();
  accessibility.subscribe('zoom', update);
  window.addEventListener('keydown', onKeyDown);
};
