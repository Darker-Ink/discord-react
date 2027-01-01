import { ListNavigatorContainer, ListNavigatorProvider, ListOrientation, useListNavigator } from 'discord-mana';
import { useId, type CSSProperties, type ReactNode, type Ref } from 'react';
import styles from './SwatchGroup.module.css';

interface SwatchGroupProps {
  label: string;

  /** In pixels. */
  size?: number;

  children: ReactNode;
}

const stay = () => Promise.resolve();

/** Squares next to each other, one of which is picked. */
export const SwatchGroup = ({ label, size = 48, children }: SwatchGroupProps) => {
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
            role="radiogroup"
            aria-label={label}
            className={styles.swatches}
            style={{ '--custom-swatch-size': `${size}px` } as CSSProperties}
          >
            {children}
          </div>
        )}
      </ListNavigatorContainer>
    </ListNavigatorProvider>
  );
};
