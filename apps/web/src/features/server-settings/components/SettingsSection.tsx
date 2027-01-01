import type { ReactNode } from 'react';
import { Heading, HiddenVisually, Text } from 'discord-mana';
import { intl, t } from '@discord/i18n';
import styles from './SettingsSection.module.css';

interface SettingsSectionProps {
  title: string;
  isRequired?: boolean;

  /** Under the title. */
  description?: ReactNode;

  /** Smaller, and right under the title. */
  hint?: string;

  /** Next to the title, like a small image to upload. */
  trailing?: ReactNode;

  children?: ReactNode;
}

/** A titled part of a modal. There's a line between two of them. */
export const SettingsSection = ({ title, isRequired, description, hint, trailing, children }: SettingsSectionProps) => (
  <section className={styles.section}>
    <div className={styles.header}>
      <div className={styles.text}>
        <div>
          <Heading variant="heading-sm/semibold" color="text-strong">
            {title}

            {isRequired && (
              <>
                <Text
                  className={styles.required}
                  tag="span"
                  variant="body-md/semibold"
                  color="text-feedback-critical"
                  aria-hidden
                >
                  *
                </Text>

                <HiddenVisually>{intl.string(t.REQUIRED)}</HiddenVisually>
              </>
            )}
          </Heading>

          {hint && (
            <Text variant="body-xs/medium" color="text-muted">
              {hint}
            </Text>
          )}
        </div>

        {description && <Text variant="body-sm/normal">{description}</Text>}
      </div>

      {trailing}
    </div>

    {children}
  </section>
);
