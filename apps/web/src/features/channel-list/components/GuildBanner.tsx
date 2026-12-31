import styles from './GuildBanner.module.css';

/** The picture of a server behind its name, and what keeps the name readable. */
export const GuildBanner = ({ src }: { src: string }) => (
  <div className={styles.container}>
    <div className={styles.window}>
      <img className={styles.image} src={src} alt="" />
    </div>

    <div className={styles.blur} />
    <div className={styles.shade} />
    <div className={styles.glass} />
  </div>
);
