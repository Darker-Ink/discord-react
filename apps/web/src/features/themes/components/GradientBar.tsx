import clsx from 'clsx';
import { Clickable } from 'discord-mana';
import styles from './GradientBar.module.css';

interface GradientBarProps {
  colors: string[];
  selected: number;
  onSelect: (index: number) => void;
}

/** In percent, with 10% of space at both ends. */
const getPosition = (index: number, count: number) => 10 + (80 * index) / (count - 1);

export const GradientBar = ({ colors, selected, onSelect }: GradientBarProps) => {
  const stops = colors.map((color, index) => `${color} ${getPosition(index, colors.length)}%`);

  return (
    <div className={styles.bar} style={{ background: `linear-gradient(to right, ${stops.join(', ')})` }}>
      {colors.map((color, index) => (
        <Clickable
          key={index}
          role="button"
          aria-label={`Color ${index + 1}, ${color}`}
          aria-pressed={index === selected}
          className={clsx(styles.color, index === selected && styles.selected)}
          style={{ left: `${getPosition(index, colors.length)}%`, backgroundColor: color }}
          onClick={() => onSelect(index)}
        />
      ))}
    </div>
  );
};
