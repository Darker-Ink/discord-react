import { useEffect, useState } from 'react';

export const useIsShiftHeld = () => {
  const [isHeld, setIsHeld] = useState(false);

  useEffect(() => {
    const update = ({ key, type }: KeyboardEvent) => {
      if (key === 'Shift') {
        setIsHeld(type === 'keydown');
      }
    };

    window.addEventListener('keydown', update);
    window.addEventListener('keyup', update);

    return () => {
      window.removeEventListener('keydown', update);
      window.removeEventListener('keyup', update);
    };
  }, []);

  return isHeld;
};
