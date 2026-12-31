import { useId, type ReactNode, type Ref } from 'react';
import {
  Heading,
  ListNavigatorContainer,
  ListNavigatorProvider,
  ListOrientation,
  Stack,
  useListNavigator,
} from 'discord-mana';
import styles from './ThemeSwatchGroup.module.css';

interface ThemeSwatchGroupProps {
  title: string;
  children: ReactNode;
}

const stay = () => Promise.resolve();

/** A titled row of swatches that the arrow keys move through. */
export const ThemeSwatchGroup = ({ title, children }: ThemeSwatchGroupProps) => {
  const id = useId();

  const navigator = useListNavigator({
    id,
    isEnabled: true,
    orientation: ListOrientation.HORIZONTAL,
    scrollToStart: stay,
    scrollToEnd: stay,
  });

  return (
    <Stack gap={16}>
      <Heading id={`${id}-title`} variant="heading-sm/semibold">
        {title}
      </Heading>

      <ListNavigatorProvider navigator={navigator}>
        <ListNavigatorContainer>
          {({ ref, ...containerProps }) => (
            <div
              {...containerProps}
              ref={ref as Ref<HTMLDivElement>}
              role="radiogroup"
              aria-labelledby={`${id}-title`}
              className={styles.swatches}
            >
              {children}
            </div>
          )}
        </ListNavigatorContainer>
      </ListNavigatorProvider>
    </Stack>
  );
};
