import { useCallback, useEffect, useRef, useState } from 'react';

interface HoverDelayOptions {
  /** In milliseconds, like the other one. */
  showDelay?: number;

  hideDelay?: number;
}

/** For something that shows when the mouse stays on an element, and stays while the mouse moves over to it. */
export const useHoverDelay = ({ showDelay = 200, hideDelay = 250 }: HoverDelayOptions = {}) => {
  const [isShown, setIsShown] = useState(false);
  const timer = useRef<number>(undefined);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setIsShown(false);
  }, []);

  const handleHoverChange = useCallback(
    (isHovered: boolean) => {
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setIsShown(isHovered), isHovered ? showDelay : hideDelay);
    },
    [showDelay, hideDelay],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return { isShown, hide, handleHoverChange };
};
