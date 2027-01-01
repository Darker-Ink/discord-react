import { clsx } from 'clsx';
import { Clickable, type ClickableProps } from 'discord-mana';
import styles from './StyleTile.module.css';

interface StyleTileProps extends ClickableProps {
  isSelected: boolean;
}

export const StyleTile = ({ isSelected, className, ...props }: StyleTileProps) => (
  <Clickable {...props} className={clsx(styles.tile, isSelected && styles.selected, className)} />
);
