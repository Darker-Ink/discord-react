import { clsx } from 'clsx';
import { Heading, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { NitroMark } from './NitroMark';
import styles from './ProfileSection.module.css';

interface ProfileSectionProps {
  title: string;

  /** For the field to be labelled by. */
  titleId?: string;

  /** Marks what needs Nitro. */
  isNitro?: boolean;

  description?: string;
  error?: string;
  isDisabled?: boolean;
  className?: string;
  children: ReactNode;
}

/** One thing to change on a profile, with a line under it. */
export const ProfileSection = ({
  title,
  titleId,
  isNitro = false,
  description,
  error,
  isDisabled = false,
  className,
  children,
}: ProfileSectionProps) => (
  <div className={clsx(styles.section, isDisabled && styles.disabled, className)} inert={isDisabled}>
    <Heading variant="body-md/medium" id={titleId} className={styles.title}>
      {title}
      {isNitro && <NitroMark />}
    </Heading>

    {description && (
      <Text variant="body-sm/normal" color="text-default" className={styles.description}>
        {description}
      </Text>
    )}

    {children}

    {error && (
      <Text variant="body-xs/normal" color="text-feedback-critical" className={styles.error}>
        {error}
      </Text>
    )}
  </div>
);
