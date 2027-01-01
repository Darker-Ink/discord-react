import { Stack } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './ControlContainer.module.css';

interface ControlContainerProps {
  children: ReactNode;
}

/** The space around a control, so that they're all at least as high as a row. */
export const ControlContainer = ({ children }: ControlContainerProps) => (
  <Stack gap={0} padding={{ top: 'xs', bottom: 'xs' }} className={styles.container}>
    {children}
  </Stack>
);
