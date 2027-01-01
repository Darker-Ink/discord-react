import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Modal, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { getPrivacyCode } from '@/features/voice/lib/privacyCode';
import { VerificationCode } from '@/shared/components/VerificationCode';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './StreamPrivacyCodeModal.module.css';

interface StreamPrivacyCodeModalProps extends ModalRenderProps {
  streamKey: string;
}

/** Everyone who watches a screen sees the same code when nobody listens in. */
export const StreamPrivacyCodeModal = ({ streamKey, ...props }: StreamPrivacyCodeModalProps) => {
  const authenticator = useClientStore(
    'rtcConnections',
    ({ streams }) => streams[streamKey]?.encryption?.epochAuthenticator,
  );

  return (
    <Modal
      {...props}
      title={intl.string(t.E2EE_STREAM_PRIVACY_CODE)}
      subtitle={intl.string(t.E2EE_STREAM_VERIFICATION_SUBTITLE)}
      actions={[]}
    >
      <Stack gap={8}>
        <VerificationCode
          title={intl.string(t.E2EE_PRIVACY_CODE)}
          code={authenticator ? getPrivacyCode(authenticator) : null}
        />

        <Text className={styles.explanation} variant="body-sm/normal" color="text-muted">
          {intl.format(t.E2EE_STREAM_VERIFICATION_FOOTER_TEXT, { helpArticle: helpArticle(HelpArticle.Encryption) })}
        </Text>
      </Stack>
    </Modal>
  );
};
