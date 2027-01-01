import styles from './GiftPlaceholder.module.css';

const LINES = ['short', 'long', 'medium', 'button'] as const;

/** While a gift link is loading. */
export const GiftPlaceholder = () => (
  <div className={styles.container}>
    <div className={styles.tile} aria-busy>
      <div className={styles.picture} />

      <div className={styles.details}>
        {LINES.map((line) => (
          <div key={line} className={styles[line]} />
        ))}
      </div>
    </div>
  </div>
);
