import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer } from 'discord-mana';

const STEPS: Record<string, -1 | 1> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
const DROP_KEYS = ['Enter', ' '];

type KeyPress = Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>;

/** Ctrl+D or Command+D on something that can be dragged. */
export const isPickUpKey = ({ key, ctrlKey, metaKey, altKey }: KeyPress) => {
  return key.toLowerCase() === 'd' && (ctrlKey || metaKey) && !altKey;
};

/** -1 or 1 for the arrow keys. */
export const getDragStep = ({ key }: KeyPress) => STEPS[key];

export const isDropKey = ({ key }: KeyPress) => DROP_KEYS.includes(key);

interface KeyboardDrag<Target> {
  /** What's picked up. */
  name: string;

  /** Where it can go, in the order that the arrow keys go through them. */
  targets: Target[];

  /** How many of them are before where it is now. */
  start: number;

  /** What screen readers say at a target. */
  getTargetName: (target: Target) => string;

  onHover: (target: Target) => void;
  onDrop: (target: Target) => void;

  /** Always called last, also when it was dropped. */
  onEnd: () => void;
}

const announce = (text: string) => AccessibilityAnnouncer.announce(text);

/** Takes the arrow keys, Enter, Space and Escape until what was picked up is dropped or the user stops. */
export const startKeyboardDrag = <Target>(drag: KeyboardDrag<Target>) => {
  const { targets } = drag;
  const listeners = new AbortController();
  let index: number | null = null;

  const end = () => {
    listeners.abort();
    drag.onEnd();
  };

  const hover = (step: -1 | 1) => {
    const next = index === null ? drag.start + Math.min(step, 0) : index + step;
    const target = targets[next];

    if (target !== undefined) {
      index = next;
      drag.onHover(target);
      announce(drag.getTargetName(target));
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = getDragStep(event);

    if (step) {
      hover(step);
    } else if (isDropKey(event)) {
      if (index !== null) {
        drag.onDrop(targets[index]);
      }

      end();
      announce(intl.string(t.DND_ITEM_DROPPED));
    } else if (event.key === 'Escape') {
      end();
      announce(intl.string(t.DND_DRAG_CANCELED));
    } else if (!isPickUpKey(event)) {
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();
  };

  const options = { capture: true, signal: listeners.signal };

  window.addEventListener('keydown', handleKeyDown, options);
  window.addEventListener('pointerdown', end, options);

  announce(intl.formatToPlainString(t.DND_ITEM_PICKED_UP, { itemName: drag.name }));
};
