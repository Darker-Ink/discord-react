import { intl, t } from '@discord/i18n';
import { AdvancedScrollerThin, StarIcon } from 'discord-mana';
import styles from './NoFavoriteGifs.module.css';

/** A joke for everyone who scrolls on. Null leaves a gap. */
const HINTS = [
  t.NO_GIF_FAVORITES_HOW_TO_FAVORITE,
  t.NO_GIF_FAVORITES_WHERE_TO_FAVORITE,
  t.NO_GIF_FAVORITES_GO_FAVORITE,
  ...new Array<null>(15).fill(null),
  t.NO_GIF_FAVORITES_FLAVOR_FAVORITE_PLEASE,
  ...new Array<null>(16).fill(null),
  t.NO_GIF_FAVORITES_FLAVOR_STILL_HERE,
];

/** Tells how to get favorites. */
export const NoFavoriteGifs = () => (
  <AdvancedScrollerThin fade className={styles.scroller}>
    <div className={styles.hints}>
      {HINTS.map((hint, index) => (
        <div key={index} className={styles.hint}>
          {hint && (
            <div className={styles.card}>
              {index === 0 && <StarIcon size="xs" color="currentColor" className={styles.star} />}
              <div className={styles.text}>{intl.string(hint)}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  </AdvancedScrollerThin>
);
