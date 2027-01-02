import { intl, t } from '@discord/i18n';
import { Fragment, useState } from 'react';
import { Badge, CircleCheckIcon, Clickable, CopyIcon, Heading, Spinner, SpinnerTypes, Text, Tooltip } from 'discord-mana';
import styles from './VerificationCode.module.css';

/** As in the styles. */
const COLUMNS = 3;

interface VerificationCodeProps {
  title: string;

  /** In groups of five digits. Null while it's being worked out. */
  code: string[] | null;

  /** Left out for codes that aren't marked as verified. */
  isVerified?: boolean;
}

export const VerificationCode = ({ title, code, isVerified }: VerificationCodeProps) => {
  const [isCopied, setIsCopied] = useState(false);

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
  };

  return (
    <div>
      <div className={styles.header}>
        <Heading variant="body-sm/semibold" color="text-strong">
          {title}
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

        {isVerified !== undefined && (
          <div className={styles.state}>
            {code ? (
              <Badge
                type={{ text: intl.string(isVerified ? t.E2EE_VERIFIED : t.NEW) }}
                variant={isVerified ? 'primary' : 'critical'}
              />
            ) : (
              <Spinner type={SpinnerTypes.SPINNING_CIRCLE} className={styles.spinner} />
            )}
          </div>
        )}
      </div>

      {code ? (
        <div className={styles.code}>
          {code.map((part, index) => (
            <Fragment key={index}>
              {index > 0 && index % COLUMNS === 0 && <hr className={styles.divider} />}

              <Text className={styles.part} variant="mono-md/bold" color="text-default">
                {part}
              </Text>
            </Fragment>
          ))}
        </div>
      ) : (
        <div className={styles.loading}>
          <Spinner />
        </div>
      )}
    </div>
  );
};
