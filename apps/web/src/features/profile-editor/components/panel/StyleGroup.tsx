import { clsx } from 'clsx';
import { CircleErrorIcon, Heading, Text, tokens } from 'discord-mana';
import type { ReactNode } from 'react';
import { NitroMark } from '@/shared/components/NitroMark';
import styles from './StyleGroup.module.css';

interface StyleGroupProps {
  title: string;
  isNitro?: boolean;
  isDisabled?: boolean;
  children: ReactNode;
}

/** One or two tiles under a title. */
export const StyleGroup = ({ title, isNitro = false, isDisabled = false, children }: StyleGroupProps) => (
  <div className={styles.group}>
    <div className={clsx(styles.label, isDisabled && styles.disabled)}>
      <Heading variant="body-sm/medium" color="currentColor" className={styles.title}>
        {title}
      </Heading>

      {isNitro && (
        <span className={styles.mark}>
          <NitroMark size="xs" color="currentColor" />
        </span>
      )}
    </div>

    {children}
  </div>
);

interface StyleErrorProps {
  id: string;
  message?: string;
}

/** What the server didn't like about a tile. */
export const StyleError = ({ id, message }: StyleErrorProps) =>
  message !== undefined && (
    <div className={styles.error} role="alert">
      <CircleErrorIcon size="xs" color={tokens.colors.TEXT_FEEDBACK_CRITICAL.css} />

      <Text id={id} variant="body-xs/normal" color="text-feedback-critical">
        {message}
      </Text>
    </div>
  );
