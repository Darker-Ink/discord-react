import clsx from 'clsx';
import type { CSSProperties } from 'react';
import { usePictureColor } from '@/shared/hooks/usePictureColor';
import styles from './GuildSplash.module.css';

/** A server's invite picture behind a page, in its own color. */
export const GuildSplash = ({ src }: { src: string }) => {
  const color = usePictureColor(src);

  return (
    <>
      <img className={styles.fill} src={src} alt="" />
      {color && <div className={clsx(styles.fill, styles.tint)} style={{ '--custom-tint': color } as CSSProperties} />}
      <div className={clsx(styles.fill, styles.shade)} />
    </>
  );
};
