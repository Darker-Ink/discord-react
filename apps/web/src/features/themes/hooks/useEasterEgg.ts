import { useState } from 'react';
import { COLOR_THEMES } from 'discord-mana';

/** Clicking every color theme in order unlocks one more. */
export const useEasterEgg = () => {
  const [tried, setTried] = useState(0);

  const onTry = (index: number) => {
    const isNext = index === tried;
    const startsOver = index === 0;

    if (isNext) {
      setTried(tried + 1);
    } else {
      setTried(startsOver ? 1 : 0);
    }
  };

  return { found: tried === COLOR_THEMES.length, onTry };
};
