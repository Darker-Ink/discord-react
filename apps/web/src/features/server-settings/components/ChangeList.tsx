import type { ReactNode } from 'react';
import { CircleCheckIcon, Stack, Text, tokens } from 'discord-mana';
import styles from './ChangeList.module.css';

interface Change {
  /** Settings that are right already are left out. */
  isNeeded: boolean;

  title: ReactNode;
  description: string;
}

/** Settings that will be turned on, with a check mark each. */
export const ChangeList = ({ changes }: { changes: Change[] }) => (
  <Stack gap={12}>
    {changes
      .filter(({ isNeeded }) => isNeeded)
      .map(({ title, description }) => (
        <Stack key={description} direction="horizontal" gap={8} align="start">
          <CircleCheckIcon className={styles.icon} size="sm" color={tokens.colors.ICON_FEEDBACK_POSITIVE} />

          <Stack gap={4}>
            <Text variant="body-md/normal">{title}</Text>

            <Text variant="body-xs/normal" color="text-subtle">
              {description}
            </Text>
          </Stack>
        </Stack>
      ))}
  </Stack>
);
