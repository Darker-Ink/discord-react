import styles from './GifPlaceholders.module.css';
import { Masonry } from './Masonry';

/** In pixels. */
const HEIGHTS = Array.from({ length: 16 }, () => Math.floor(Math.random() * 100) + 120);

/** In milliseconds, from one to the next. */
const DELAY = 75;

const getHeight = (index: number) => HEIGHTS[index];

/** While the GIFs load. */
export const GifPlaceholders = ({ maxColumns }: { maxColumns: number }) => (
  <Masonry
    count={HEIGHTS.length}
    maxColumns={maxColumns}
    getHeight={getHeight}
    renderItem={(index, style) => (
      <div key={index} className={styles.placeholder} style={{ ...style, animationDelay: `${index * DELAY}ms` }} />
    )}
  />
);
