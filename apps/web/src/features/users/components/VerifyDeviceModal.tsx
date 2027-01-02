import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { InlineNotice, Text, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { helpArticle } from '@/shared/lib/helpArticle';
import { VerificationCode } from '@/shared/components/VerificationCode';
import { getDisplayName, type Person } from '@/shared/lib/names';
import styles from './VerifyDeviceModal.module.css';

interface VerifyDeviceModalProps extends ModalRenderProps {
  user: Person;

  /** In groups of five digits. Null while it's being worked out. */
  code: string[] | null;

  isVerified: boolean;

  /** Other devices of theirs that were verified before. */
  verifiedDeviceCount?: number;

  /** Whether each side keeps its key between calls. */
  isMyKeyPersistent: boolean;

  isTheirKeyPersistent: boolean;

  onVerify: () => unknown;
  onClear: () => unknown;
}

/** When a new code is made, with a link to more about it. */
const getExplanation = ({
  user,
  isMyKeyPersistent,
  isTheirKeyPersistent,
}: Pick<VerifyDeviceModalProps, 'user' | 'isMyKeyPersistent' | 'isTheirKeyPersistent'>) => {
  const helpLink = { helpArticle: helpArticle(HelpArticle.Encryption) };

  if (isMyKeyPersistent && isTheirKeyPersistent) {
    return intl.format(t.E2EE_PERSISTENT_VERIFICATION_DESC, helpLink);
  }

  if (isMyKeyPersistent) {
    return intl.format(t.E2EE_OTHER_USER_TRANSIENT_VERIFICATION_DESC, { ...helpLink, username: getDisplayName(user) });
  }

  return isTheirKeyPersistent
    ? intl.format(t.E2EE_CURRENT_USER_TRANSIENT_VERIFICATION_DESC, helpLink)
    : intl.format(t.E2EE_TRANSIENT_VERIFICATION_DESC, helpLink);
};

/** Compares the encryption keys of a call by reading a code to each other. */
export const VerifyDeviceModal = ({
  user,
  code,
  isVerified,
  verifiedDeviceCount = 0,
  isMyKeyPersistent,
  isTheirKeyPersistent,
  onVerify,
  onClear,
  ...props
}: VerifyDeviceModalProps) => (
  <FormModal
    {...props}
    title={intl.string(t.E2EE_VERIFICATION_CODE)}
    subtitle={intl.format(t.E2EE_USER_VERIFICATION_SUBTITLE, { username: getDisplayName(user) })}
    submitText={intl.string(isVerified ? t.E2EE_CLEAR_VERIFICATION : t.E2EE_MARK_AS_VERIFIED)}
    canSubmit={code !== null}
    onSubmit={isVerified ? onClear : onVerify}
  >
    <div>
      {verifiedDeviceCount > 0 && (
        <div className={styles.notice}>
          <InlineNotice
            type="info"
            role="none"
            message={intl.formatToPlainString(t.E2EE_USER_EXISTING_PERSISTENT_VERIFICATIONS, {
              count: verifiedDeviceCount,
            })}
          />
        </div>
      )}

      <VerificationCode title={intl.string(t.E2EE_VERIFICATION_CODE)} code={code} isVerified={isVerified} />

      <Text variant="body-sm/normal" color="text-muted" className={styles.explanation}>
        {getExplanation({ user, isMyKeyPersistent, isTheirKeyPersistent })}
      </Text>
    </div>
  </FormModal>
);
