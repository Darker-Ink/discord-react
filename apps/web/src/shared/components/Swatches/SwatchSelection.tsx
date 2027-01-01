import { CircleCheckIcon, tokens } from 'discord-mana';
import styles from './SwatchSelection.module.css';

/** The ring and the tick around what's picked. */
export const SwatchSelection = () => (
  <div className={styles.selection}>
    <CircleCheckIcon
      className={styles.check}
      color={tokens.unsafe_rawColors.BRAND_500.css}
      secondaryColor={tokens.unsafe_rawColors.WHITE.css}
    />
  </div>
);
