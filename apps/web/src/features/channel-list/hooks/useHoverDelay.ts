import { useCallback, useEffect, useRef, useState } from 'react';

const SHOW_DELAY = 200;
const HIDE_DELAY = 250;

/** For something that shows when the mouse stays on an element, and stays while the mouse moves over to it. */
export const useHoverDelay = () => {
  const [isShown, setIsShown] = useState(false);
  const timer = useRef<number>(undefined);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setIsShown(false);
  }, []);

  const handleHoverChange = useCallback((isHovered: boolean) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setIsShown(isHovered), isHovered ? SHOW_DELAY : HIDE_DELAY);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { isShown, hide, handleHoverChange };
};
