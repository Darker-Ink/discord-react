import styles from './RowPlaceholders.module.css';

/** In percent of the row. Discord picks them by chance. */
const WIDTHS = [
  [32, 74],
  [48, 52],
  [21, 88],
  [39, 63],
  [54, 41],
  [27, 69],
];

/** Where apps or commands will be. */
export const RowPlaceholders = ({ count }: { count: number }) => {
  return WIDTHS.slice(0, count).map(([name, description]) => (
    <div key={name} className={styles.row}>
      <div className={styles.icon} />

      <div className={styles.texts}>
        <div className={styles.name} style={{ width: `${name}%` }} />
        <div className={styles.description} style={{ width: `${description}%` }} />
      </div>
    </div>
  ));
};
