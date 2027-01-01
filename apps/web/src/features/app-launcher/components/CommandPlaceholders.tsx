import styles from './CommandPlaceholders.module.css';

/** In percent. Discord picks them by chance. */
const WIDTHS = [
  [14, 72],
  [26, 45],
  [19, 88],
  [11, 61],
  [23, 37],
];

/** Where the commands of an app will be. */
export const CommandPlaceholders = () => {
  return WIDTHS.map(([name, description]) => (
    <div key={name} className={styles.command}>
      <div className={styles.texts}>
        <div className={styles.name} style={{ width: `${name}%` }} />
        <div className={styles.description} style={{ width: `${description}%` }} />
      </div>
    </div>
  ));
};
