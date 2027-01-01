import { useState } from 'react';
import { intl, t } from '@discord-react/intl';
import { Button, Divider, Heading, Modal, Text, TextInput, type ModalRenderProps } from 'discord-mana';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { useSubmit, ModalForm } from '@/features/modals';
import { QrCode } from '@/shared/components/QrCode';
import { createTotpSecret, getTotpUrl, normalizeTotpSecret } from '@/features/account/lib/totp';
import type { AccountUser } from '@/features/account/lib/types';
import authenticatorApp from '@/features/account/assets/authenticator-app.png';
import verificationCode from '@/features/account/assets/verification-code.svg';
import { client } from '@/shared/lib/client';
import type { BackupCode } from '@discord-react/core';
import styles from './EnableTotpModal.module.css';
import { SetupStep } from './SetupStep';

const AUTHY_URL = 'https://www.authy.com/';
const GOOGLE_AUTHENTICATOR_URL = 'https://support.google.com/accounts/answer/1066447?hl=en';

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
    const backupCodes = await client.account.enableTotp(normalizeTotpSecret(secret), code);

    props.onClose();
    onEnabled(backupCodes);
  });

  return (
    <Modal {...props} title="Enable Authenticator App" subtitle="Make your account safer in 3 easy steps:">
      <SetupStep
        image={<img src={authenticatorApp} alt="" width={100} height={100} />}
        title={intl.string(t.TWO_FA_DOWNLOAD_APP_LABEL)}
      >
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

      <SetupStep image={<img src={verificationCode} alt="" />} title={intl.string(t._TWO_FA_LOGIN_LABEL)}>
        <Text variant="body-md/normal">Enter the 6-digit verification code generated.</Text>

        <ModalForm className={styles.form} onSubmit={submit}>
          <TextInput
            label="Enter Discord Auth Code"
            hideLabel
            fullWidth
            autoFocus
            placeholder="000 000"
            maxLength={7}
            inputMode="numeric"
            autoComplete="one-time-code"
            value={typedCode}
            error={error}
            onChange={setTypedCode}
          />

          <Button text={intl.string(t.TWO_FA_ACTIVATE)} type="submit" loading={isPending} />
        </ModalForm>
      </SetupStep>
    </Modal>
  );
};
