import { clsx } from 'clsx';
import {
  FocusRing,
  getGradientBackground,
  int2hex,
  ListNavigatorContainer,
  ListNavigatorProvider,
  ListOrientation,
  useListItem,
  useListNavigator,
} from 'discord-mana';
import { useId, type ReactNode, type Ref } from 'react';
import styles from './ColorList.module.css';

const stay = () => Promise.resolve();

interface ColorListProps {
  label: string;
  children: ReactNode;
}

export const ColorList = ({ label, children }: ColorListProps) => {
  const navigator = useListNavigator({
    id: useId(),
    isEnabled: true,
    orientation: ListOrientation.HORIZONTAL,
    scrollToStart: stay,
    scrollToEnd: stay,
  });

  return (
    <ListNavigatorProvider navigator={navigator}>
      <ListNavigatorContainer>
        {({ ref, ...containerProps }) => (
          <div
            {...containerProps}
            ref={ref as Ref<HTMLDivElement>}
            role="listbox"
            aria-label={label}
            className={styles.list}
          >
            {children}
          </div>
        )}
      </ListNavigatorContainer>
    </ListNavigatorProvider>
  );
};

/** Colors next to each other. */
export const ColorStripes = ({ colors }: { colors: readonly number[] }) =>
  colors.map((color, index) => <span key={index} className={styles.stripe} style={{ background: int2hex(color) }} />);

interface ColorSwatchProps {
  id: string;
  colors: readonly number[];
  label: string;

  /** The colors go over into each other. */
  isGradient?: boolean;

  isSelected: boolean;
  onSelect: () => void;
}

export const ColorSwatch = ({ id, colors, label, isGradient = false, isSelected, onSelect }: ColorSwatchProps) => (
  <FocusRing offset={-2}>
    <button
      type="button"
      {...useListItem(id)}
      role="option"
      aria-label={label}
      aria-selected={isSelected}
      className={clsx(styles.swatch, isSelected && styles.selected)}
      onClick={onSelect}
    >
      <span className={styles.fill} style={isGradient ? { background: getGradientBackground(colors, 90) } : undefined}>
        {!isGradient && <ColorStripes colors={colors} />}
      </span>
    </button>
  </FocusRing>
);
