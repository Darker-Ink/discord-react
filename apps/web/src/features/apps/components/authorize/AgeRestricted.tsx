import { intl, t } from '@discord/i18n';
import { ImageWarningIcon, Text, tokens } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './AgeRestricted.module.css';

interface AgeRestrictedProps {
  isRestricted: boolean;
  children: ReactNode;
}

/** Blurs what the user is too young for. */
export const AgeRestricted = ({ isRestricted, children }: AgeRestrictedProps) => {
  if (!isRestricted) {
    return children;
  }

  return (
    <div className={styles.container}>
      <div className={styles.content} inert>
        {children}
      </div>

      <div className={styles.warning} role="status">
        <ImageWarningIcon size="lg" color={tokens.colors.TEXT_DEFAULT} />

        <Text tag="div" variant="heading-sm/semibold" color="text-strong">
          {intl.string(t.OBSCURED_SURFACE_AGE_RESTRICTED_HEADING)}
        </Text>

        <Text variant="body-sm/normal" color="text-muted">
          {intl.string(t.OBSCURED_SURFACE_AGE_RESTRICTED_DESCRIPTION)}
        </Text>
      </div>
    </div>
  );
};
