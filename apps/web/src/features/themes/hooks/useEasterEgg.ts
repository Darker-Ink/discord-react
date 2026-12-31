import { useState } from 'react';
import { COLOR_THEMES } from 'discord-mana';

/** Discord has one more color theme, for whoever tries all the others from first to last. */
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
