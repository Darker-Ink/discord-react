import { AccessibilityPreferencesContext, isThemeLight, useThemeContext } from 'discord-mana';
import { useContext, useEffect, useState } from 'react';
import glass from '@/features/search/assets/indexing-glass.svg';
import papersDark from '@/features/search/assets/indexing-dark.svg';
import papersLight from '@/features/search/assets/indexing-light.svg';
import papers from '@/features/search/assets/indexing-papers.svg';
import styles from './IndexingPicture.module.css';

/** In milliseconds, as long as the way to the next place takes. */
const MOVE_TIME = 585;

const getRandom = (from: number, to: number) => from + Math.random() * (to - from);

const getRandomPlace = () => ({ x: getRandom(-74, 95), y: getRandom(-59, 75) });

/** A magnifying glass that looks around. It stays where it is when the user wants less motion. */
const useGlassPlace = () => {
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const [place, setPlace] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion.enabled) {
      return;
    }

    const timer = setInterval(() => setPlace(getRandomPlace()), MOVE_TIME);

    return () => clearInterval(timer);
  }, [reducedMotion.enabled]);

  return reducedMotion.enabled ? { x: 0, y: 0 } : place;
};

export const IndexingPicture = () => {
  const { theme } = useThemeContext();
  const { x, y } = useGlassPlace();

  return (
    <div className={styles.picture}>
      <img src={isThemeLight(theme) ? papersLight : papersDark} alt="" />

      {/* The papers have colors only behind the glass. */}
      <div className={styles.lens} style={{ transform: `translate(${x}px, ${y}px)` }}>
        <img className={styles.colors} src={papers} alt="" style={{ transform: `translate(${-x}px, ${-y}px)` }} />
      </div>

      <img className={styles.glass} src={glass} alt="" style={{ transform: `translate(${x}px, ${y}px)` }} />
    </div>
  );
};
