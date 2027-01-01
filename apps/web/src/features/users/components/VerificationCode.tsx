import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Badge, CircleCheckIcon, Clickable, CopyIcon, Heading, Spinner, Text, Tooltip } from 'discord-mana';
import styles from './VerificationCode.module.css';

interface VerificationCodeProps {
  /** In groups of five digits. Null while it's being worked out. */
  code: string[] | null;

  isVerified: boolean;
}

export const VerificationCode = ({ code, isVerified }: VerificationCodeProps) => {
  const [isCopied, setIsCopied] = useState(false);

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
  };

  return (
    <div>
      <div className={styles.header}>
        <Heading variant="body-sm/semibold" color="text-strong">
          {intl.string(t.E2EE_VERIFICATION_CODE)}
        </Heading>

        {code && (
          <Tooltip text={intl.string(isCopied ? t.COPIED : t.COPY)}>
            <Clickable
              className={styles.copy}
              aria-label={intl.string(t.COPY)}
              onClick={() => void copy(code.join(' '))}
            >
              {isCopied ? (
                <CircleCheckIcon size="xxs" color="var(--text-feedback-positive)" />
              ) : (
                <CopyIcon size="xxs" color="var(--interactive-text-default)" />
              )}
            </Clickable>
          </Tooltip>
        )}

        <div className={styles.state}>
          {code && (
            <Badge
              type={{ text: intl.string(isVerified ? t.E2EE_VERIFIED : t.NEW) }}
              variant={isVerified ? 'primary' : 'critical'}
            />
          )}
        </div>
      </div>

      <div className={styles.code}>
        {code ? (
          code.map((part, index) => (
            <Text key={index} className={styles.part} variant="mono-md/bold" color="text-default">
              {part}
            </Text>
          ))
        ) : (
          <div className={styles.loading}>
            <Spinner />
          </div>
        )}
      </div>
    </div>
  );
};
