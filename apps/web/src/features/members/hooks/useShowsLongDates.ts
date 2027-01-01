import { useEffect, useState } from 'react';

/** Ctrl and Shift together show exact dates while they're held. */
export const useShowsLongDates = () => {
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const update = (event: KeyboardEvent) => setIsShown(event.shiftKey && (event.ctrlKey || event.metaKey));
    const reset = () => setIsShown(false);

    window.addEventListener('keydown', update);
    window.addEventListener('keyup', update);
    window.addEventListener('blur', reset);

    return () => {
      window.removeEventListener('keydown', update);
      window.removeEventListener('keyup', update);
      window.removeEventListener('blur', reset);
    };
  }, []);

  return isShown;
};
