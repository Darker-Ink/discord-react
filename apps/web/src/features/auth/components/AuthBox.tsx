import clsx from 'clsx';
import { Heading, Stack, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './AuthBox.module.css';

interface AuthBoxProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}

/** The box in the middle of the login screen, with a centered title. */
export const AuthBox = ({ title, description, children }: AuthBoxProps) => (
  <section className={clsx(styles.box, styles.padded)}>
    <Stack gap={20}>
      <Stack as="header" gap={8} className={styles.header}>
        <Heading variant="heading-xl/semibold" color="text-strong">
          {title}
        </Heading>

        {description && (
          <Text variant="body-md/normal" color="text-default">
            {description}
          </Text>
        )}
      </Stack>

      {children}
    </Stack>
  </section>
);
