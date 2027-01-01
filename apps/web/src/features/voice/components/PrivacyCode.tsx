import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, CircleCheckIcon, CopyIcon, Spinner, Text } from 'discord-mana';
import { useEffect, useState } from 'react';
import { getPrivacyCode } from '@/features/voice/lib/privacyCode';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './ConnectionDetails.module.css';
import { SecureBanner } from './SecureBanner';

const COPIED_DURATION = 2000;

/** Everyone in the call sees the same code when nobody listens in. */
export const PrivacyCode = () => {
  const authenticator = useClientStore('rtcConnections', ({ voice }) => voice?.encryption?.epochAuthenticator);
  const chunks = authenticator ? getPrivacyCode(authenticator) : null;
  const [isCopied, setCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) {
      return;
    }

    const timer = setTimeout(() => setCopied(false), COPIED_DURATION);

    return () => clearTimeout(timer);
  }, [isCopied]);

  const copy = async () => {
    await navigator.clipboard.writeText(chunks?.join(' ') ?? '');
    setCopied(true);
  };

  return (
    <div className={styles.content}>
      <Text variant="body-sm/semibold" color="text-strong">
        {intl.string(t.E2EE_VOICE_PRIVACY_CODE)}
      </Text>

      <Text variant="body-xs/normal" color="text-muted">
        {intl.format(t.E2EE_CALL_VERIFICATION_FOOTER_TEXT, { helpArticle: helpArticle(HelpArticle.Encryption) })}
      </Text>

      <div className={styles.codeBox}>
        {chunks ? (
          <div className={styles.code}>
            {chunks.map((chunk, index) => (
              <Text key={index} variant="mono-md/bold" color="text-default" selectable>
                {chunk}
              </Text>
            ))}
          </div>
        ) : (
          <Spinner />
        )}
      </div>

      {chunks && (
        <Button
          variant="secondary"
          size="sm"
          icon={isCopied ? CircleCheckIcon : CopyIcon}
          text={intl.string(isCopied ? t.COPIED : t.COPY)}
          fullWidth
          onClick={() => void copy()}
        />
      )}

      <hr className={styles.separator} />

      <Text variant="body-xs/normal" color="text-subtle">
        {intl.string(t.E2EE_RTC_PANEL_CALL_VERIFICATION_SUBTITLE)}
      </Text>

      <SecureBanner text={intl.string(t.E2EE_END_TO_END_ENCRYPTED)} />
    </div>
  );
};
