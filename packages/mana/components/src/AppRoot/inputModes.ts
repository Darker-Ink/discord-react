import { useEffect, useLayoutEffect, useState } from 'react';
import { useRenderWindow } from '../Popout/windowDispatch';

// Keys that switch Discord into keyboard mode (focus rings on). Outside text fields only Tab does.
const NAVIGATION_KEYS = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'F6']);

const TEXT_INPUT_TYPES = new Set(
  'text password number date datetime-local time week month email search tel url'.split(' '),
);

// Not with instanceof: elements in another window have their own classes.
const isTextField = (element: Element | null) =>
  element != null &&
  ((element.localName === 'input' && TEXT_INPUT_TYPES.has((element as HTMLInputElement).type)) ||
    element.localName === 'textarea' ||
    (element as HTMLElement).isContentEditable);

export interface KeyboardMode {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
  isFirstTabMoving: boolean;
}

// Mirrors the client's keyboard-mode listener: navigation keys turn it on, any mouse press turns it off. All windows
// of the app are in the same mode.
export const useKeyboardModeKeys = ({ enabled, setEnabled, isFirstTabMoving }: KeyboardMode) => {
  const view = useRenderWindow();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isTyping = isTextField(view.document.activeElement);

      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.key !== 'Tab' && (event.shiftKey || isTyping)) return;
      if (!NAVIGATION_KEYS.has(event.key)) return;

      setEnabled(true);

      // The first Tab in a text field only shows the ring around it, so that people see where they start.
      if (isTyping && !isFirstTabMoving) event.preventDefault();
    };

    const onMouseDown = () => setEnabled(false);

    // Not while capturing: keys that a slider or a menu keeps for itself don't count.
    if (enabled) view.addEventListener('mousedown', onMouseDown);
    else view.addEventListener('keydown', onKeyDown);

    return () => {
      view.removeEventListener('keydown', onKeyDown);
      view.removeEventListener('mousedown', onMouseDown);
    };
  }, [view, enabled, setEnabled, isFirstTabMoving]);
};

const MODIFIER_KEYS = new Set(['Shift', 'Alt', 'Meta', 'Control']);

// Moving the mouse turns this on, and typing turns it off. Some hover styles only count while it's on.
export const useMouseMode = () => {
  const view = useRenderWindow();
  const [enabled, setEnabled] = useState(false);

  useLayoutEffect(() => {
    const onMouseMove = () => setEnabled(true);

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey || MODIFIER_KEYS.has(event.key)) return;

      setEnabled(false);
    };

    if (enabled) view.addEventListener('keyup', onKeyUp);
    else view.addEventListener('mousemove', onMouseMove);

    return () => {
      view.removeEventListener('keyup', onKeyUp);
      view.removeEventListener('mousemove', onMouseMove);
    };
  }, [view, enabled]);

  return enabled;
};
