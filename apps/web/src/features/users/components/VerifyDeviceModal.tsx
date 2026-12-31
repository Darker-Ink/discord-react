import { Anchor, InlineNotice, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { helpArticle } from '@/shared/lib/helpArticle';
import { getDisplayName, type Person } from '@/shared/lib/userNames';
import { VerificationCode } from './VerificationCode';
import styles from './VerifyDeviceModal.module.css';

const ENCRYPTION_ARTICLE = '25968222946071';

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

const getExplanation = ({
  user,
  isMyKeyPersistent,
  isTheirKeyPersistent,
}: Pick<VerifyDeviceModalProps, 'user' | 'isMyKeyPersistent' | 'isTheirKeyPersistent'>) => {
  if (isMyKeyPersistent && isTheirKeyPersistent) {
    return 'This code should match any time these devices are on a call together.';
  }

  if (isMyKeyPersistent) {
    return (
      <>
        A new code is generated when <strong>{getDisplayName(user)}</strong> joins a call or either of you change
        devices.
      </>
    );
  }

  return isTheirKeyPersistent
    ? 'A new code is generated when you join a call or either of you change devices.'
    : 'A new code is generated when either of you join a call or change devices.';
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
    title="Verification Code"
    subtitle={
      <>
        Compare the numbers below with <strong>{getDisplayName(user)}</strong>. If they match, mark them as verified.
      </>
    }
    submitText={isVerified ? 'Clear Verification' : 'Mark as Verified'}
    canSubmit={code !== null}
    onSubmit={isVerified ? onClear : onVerify}
  >
    <Stack gap={16}>
      {verifiedDeviceCount > 0 && (
        <InlineNotice
          type="info"
          role="none"
          message={`${verifiedDeviceCount} ${verifiedDeviceCount === 1 ? 'device' : 'devices'} previously verified`}
        />
      )}

      <VerificationCode code={code} isVerified={isVerified} />

      <Text variant="body-sm/normal" color="text-muted" className={styles.explanation}>
        {getExplanation({ user, isMyKeyPersistent, isTheirKeyPersistent })}{' '}
        <Anchor href={helpArticle(ENCRYPTION_ARTICLE)}>Learn more about end-to-end encryption.</Anchor>
      </Text>
    </Stack>
  </FormModal>
);
