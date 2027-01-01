import clsx from 'clsx';
import styles from './DropHighlight.module.css';

interface DropHighlightProps {
  /** A channel can have two rows, its name and the people in it. Together they get one border. */
  part: 'all' | 'name' | 'people';
}

/** Over a voice channel that takes whoever is dragged to it. */
export const DropHighlight = ({ part }: DropHighlightProps) => (
  <div className={clsx(styles.highlight, part === 'name' && styles.name, part === 'people' && styles.people)} />
);
