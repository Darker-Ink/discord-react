import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Button, ButtonGroup, CloseButton, Heading, type ButtonProps } from 'discord-mana';
import styles from './MfaStep.module.css';
import type { MfaStepProps } from './types';

interface MfaStepLayoutProps extends Pick<MfaStepProps, 'challenge' | 'onStepChange' | 'onClose' | 'isEmbedded'> {
  subtitle?: string;

  /** The button that answers. */
  action?: ButtonProps;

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
  children,
}: MfaStepLayoutProps) => {
  const canSwitch = challenge.methods.length > 1;

  return (
    <div className={clsx(styles.step, { [styles.embedded]: isEmbedded })}>
      {!isEmbedded && (
        <header className={styles.header}>
          <div className={styles.titles}>
            <Heading variant="heading-xl/semibold" color="text-strong">
              Multi-Factor Authentication
            </Heading>

            {subtitle && <Heading variant="heading-lg/semibold">{subtitle}</Heading>}
          </div>

          <div className={styles.close}>
            <CloseButton onClick={onClose} />
          </div>
        </header>
      )}

      {children && <div className={styles.content}>{children}</div>}

      {action && (
        <ButtonGroup fullWidth>
          {canSwitch && (
            <Button variant="secondary" text="Verify with something else" onClick={() => onStepChange('list')} />
          )}

          <Button variant="primary" {...action} />
        </ButtonGroup>
      )}
    </div>
  );
};
