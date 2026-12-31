import { useState } from 'react';
import {
  Button,
  Divider,
  Heading,
  MobilePhoneIcon,
  Modal,
  ShieldLockIcon,
  Text,
  TextInput,
  type ModalRenderProps,
} from 'discord-mana';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { useSubmit } from '@/features/modals';
import { QrCode } from '@/shared/components/QrCode';
import { ModalForm } from '@/features/account/components/form/ModalForm';
import type { BackupCode } from '@/features/account/lib/mfa';
import { enableTotp } from '@/features/account/lib/mfaActions';
import { createTotpSecret, getTotpUrl, normalizeTotpSecret } from '@/features/account/lib/totp';
import type { AccountUser } from '@/features/account/lib/types';
import styles from './EnableTotpModal.module.css';
import { IconTile } from './IconTile';
import { SetupStep } from './SetupStep';

const AUTHY_URL = 'https://www.authy.com/';
const GOOGLE_AUTHENTICATOR_URL = 'https://support.google.com/accounts/answer/1066447?hl=en';

const CODE_LENGTH = 6;

export interface EnableTotpModalProps extends ModalRenderProps {
  user: AccountUser;

  /** Called with the new backup codes, after the modal has closed. */
  onEnabled: (backupCodes: BackupCode[]) => void;
}

export const EnableTotpModal = ({ user, onEnabled, ...props }: EnableTotpModalProps) => {
  const [secret] = useState(createTotpSecret);
  const [typedCode, setTypedCode] = useState('');
  const code = typedCode.replace(/\s/g, '');

  const { submit, isPending, error } = useSubmit(async () => {
    const backupCodes = await enableTotp(code, normalizeTotpSecret(secret));

    props.onClose();
    onEnabled(backupCodes);
  });

  return (
    <Modal {...props} title="Enable Authenticator App" subtitle="Make your account safer in 3 easy steps:">
      <SetupStep image={<IconTile icon={MobilePhoneIcon} size="lg" />} title="Download an authenticator app">
        <Text variant="body-md/normal">
          Download and install <ExternalLink href={AUTHY_URL}>Authy</ExternalLink> or{' '}
          <ExternalLink href={GOOGLE_AUTHENTICATOR_URL}>Google Authenticator</ExternalLink> for your phone or tablet.
        </Text>
      </SetupStep>

      <Divider className={styles.divider} />

      <SetupStep
        image={<QrCode value={getTotpUrl(user.email ?? user.username, secret)} aria-label="Scan the QR code" />}
        title="Scan the QR code"
      >
        <Text variant="body-md/normal">
          Open the authentication app and scan the image to the left using your phone's camera.
        </Text>

        <div className={styles.manual}>
          <Heading variant="heading-xs/semibold">2FA Key (Manual entry)</Heading>

          <Text className={styles.secret} variant="body-md/normal" selectable>
            {secret}
          </Text>
        </div>
      </SetupStep>

      <Divider className={styles.divider} />

      <SetupStep image={<IconTile icon={ShieldLockIcon} size="lg" />} title="Log in with your code">
        <Text variant="body-md/normal">Enter the 6-digit verification code generated.</Text>

        <ModalForm className={styles.form} canSubmit={code.length === CODE_LENGTH} onSubmit={submit}>
          <TextInput
            label="Enter Discord Auth Code"
            hideLabel
            fullWidth
            autoFocus
            placeholder="000 000"
            maxLength={CODE_LENGTH + 1}
            inputMode="numeric"
            autoComplete="one-time-code"
            value={typedCode}
            error={error}
            onChange={setTypedCode}
          />

          <Button text="Activate" type="submit" disabled={code.length !== CODE_LENGTH} loading={isPending} />
        </ModalForm>
      </SetupStep>
    </Modal>
  );
};
