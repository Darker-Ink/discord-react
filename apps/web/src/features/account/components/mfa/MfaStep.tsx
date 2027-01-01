import type { ReactNode } from 'react';
import { intl, t } from '@discord/i18n';
import { Button, ButtonGroup, CloseButton, Heading, Text, type ButtonProps } from 'discord-mana';
import styles from './MfaStep.module.css';
import type { MfaStepProps } from './types';

interface MfaStepLayoutProps extends Pick<MfaStepProps, 'challenge' | 'onStepChange' | 'onClose' | 'isEmbedded'> {
  subtitle?: string;

  /** The button that answers. */
  action?: ButtonProps;

  /** Under the content. */
  error?: string;

  children?: ReactNode;
}

/** The title, the content and the buttons that every step has. */
export const MfaStep = ({
  challenge,
  subtitle,
  action,
  onStepChange,
  onClose,
  isEmbedded,
  error,
  children,
}: MfaStepLayoutProps) => {
  const canSwitch = challenge.methods.length > 1;

  return (
    <>
      {!isEmbedded && (
        <header className={styles.header}>
          <Heading className={styles.title} variant="heading-xl/semibold" color="text-strong">
            {intl.string(t.MFA_V2_HEADER)}
          </Heading>

          {subtitle && <Heading variant="heading-lg/semibold">{subtitle}</Heading>}

          <div className={styles.close}>
            <CloseButton onClick={onClose} />
          </div>
        </header>
      )}

      {(children || error) && (
        <div className={isEmbedded ? styles.embeddedContent : styles.content}>
          {children}

          {error && (
            <Text className={styles.error} variant="body-sm/normal" color="text-feedback-critical" role="alert">
              {error}
            </Text>
          )}
        </div>
      )}

      {action && (
        <div className={isEmbedded ? styles.embeddedFooter : styles.footer}>
          <ButtonGroup fullWidth>
            {canSwitch && (
              <Button
                variant="secondary"
                text={intl.string(t.MFA_V2_GO_TO_SELECT)}
                onClick={() => onStepChange('list')}
              />
            )}

            <Button variant="primary" {...action} />
          </ButtonGroup>
        </div>
      )}
    </>
  );
};
