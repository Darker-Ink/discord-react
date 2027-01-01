import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import { Anchor, Card, Stack, Text, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit, useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import type { BackupCode, BackupCodeNonces } from '@discord/core';
import type { BackupCodesProof } from '@/features/account/lib/backupCodesStore';
import styles from './BackupCodesKeyModal.module.css';

export interface BackupCodesKeyModalProps extends ModalRenderProps {
  /** For sending another key. */
  password: string;

  nonces: BackupCodeNonces;
  onCodes: (codes: BackupCode[], proof: BackupCodesProof) => void;
}

/** Asks for the key that was emailed, and gives the backup codes. */
export const BackupCodesKeyModal = ({ password, nonces: firstNonces, onCodes, ...props }: BackupCodesKeyModalProps) => {
  const [key, setKey] = useState('');
  const [nonces, setNonces] = useState(firstNonces);
  const [isResent, setIsResent] = useState(false);

  const form = useFormSubmit(async () => {
    const codes = await client.account.getBackupCodes(key.trim(), nonces.nonce);

    onCodes(codes, { key: key.trim(), regenerateNonce: nonces.regenerate_nonce });
  }, props.onClose);

  const resending = useSubmit(async () => {
    setNonces(await client.account.sendBackupCodesKey(password));
    setIsResent(true);
  });

  return (
    <FormModalFrame
      {...props}
      form={{ ...form, error: undefined }}
      title={intl.string(t.TWO_FA_CONFIRM_VIEW_BACKUP_CODES_LABEL)}
      submitText={intl.string(t.TWO_FA_VIEW_CODES_SUBMIT)}
      canSubmit={key !== ''}
    >
      <Stack gap={8}>
        <Text className={styles.intro} variant="body-md/normal">
          {intl.string(t.TWO_FA_CONFIRM_VIEW_BACKUP_CODES_BODY)}
        </Text>

        {isResent && (
          <Card className={styles.resent} type={Card.Types.SUCCESS}>
            <Text variant="body-md/normal">{intl.string(t.TWO_FA_CONFIRM_VIEW_RESEND_EMAIL_SUCCESS)}</Text>
          </Card>
        )}

        <TextInput
          label={intl.string(t.TWO_FA_CONFIRM_VIEW_BACKUP_CODES_INPUT_LABEL)}
          autoComplete="one-time-code"
          autoFocus
          maxLength={8}
          value={key}
          error={form.fieldErrors.key ?? form.error ?? resending.error}
          onChange={setKey}
        />

        <Text variant="body-sm/normal">
          <Anchor onClick={() => void resending.submit()}>
            {intl.string(t.TWO_FA_CONFIRM_VIEW_RESEND_EMAIL_PROMPT)}
          </Anchor>
        </Text>
      </Stack>
    </FormModalFrame>
  );
};
