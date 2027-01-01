import { useState } from 'react';
import { intl, t } from '@discord-react/intl';
import {
  Button,
  FlexDirection,
  Heading,
  InlineNotice,
  LegacyModalCloseButton,
  LegacyModalHeader,
  ModalContent,
  Stack,
  Text,
  TextInput,
} from 'discord-mana';
import { ModalForm, useFormSubmit } from '@/features/modals';
import { PasswordField } from '@/features/account/components/PasswordField';
import artwork from '@/features/account/assets/claim-account.svg';
import { client } from '@/shared/lib/client';
import styles from './ClaimAccountModal.module.css';

interface ClaimFormProps {
  onClaimed: (email: string) => void;
  onClose: () => void;
}

export const ClaimForm = ({ onClaimed, onClose }: ClaimFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const form = useFormSubmit(
    () => client.account.updateAccount({ email, password }),
    () => onClaimed(email),
    ['email', 'password'],
  );

  const canSubmit = email !== '' && password !== '';

  return (
    <div>
      <LegacyModalHeader className={styles.header} direction={FlexDirection.VERTICAL} separator={false}>
        <img className={styles.artwork} src={artwork} alt="" />

        <Heading className={styles.title} variant="heading-xl/semibold">
          {intl.string(t.FINISH_SIGNING_UP)}
        </Heading>

        <Text className={styles.subtitle} variant="body-md/normal" color="text-default">
          {intl.string(t.CLAIM_ACCOUNT_BODY_2)}
        </Text>

        <LegacyModalCloseButton className={styles.close} onClick={onClose} />
      </LegacyModalHeader>

      <ModalContent>
        <ModalForm className={styles.form} canSubmit={canSubmit} onSubmit={form.submit}>
          <Stack gap={16}>
            {form.error && <InlineNotice type="critical" role="alert" message={form.error} />}

            <TextInput
              label={intl.string(t.FORM_LABEL_EMAIL)}
              autoComplete="email"
              autoFocus
              value={email}
              error={form.fieldErrors.email}
              onChange={setEmail}
            />

            <PasswordField
              autoComplete="new-password"
              value={password}
              error={form.fieldErrors.password}
              onChange={setPassword}
            />

            <Button
              text={intl.string(t.CLAIM_ACCOUNT)}
              type="submit"
              fullWidth
              loading={form.isPending}
              disabled={!canSubmit}
            />
          </Stack>
        </ModalForm>
      </ModalContent>
    </div>
  );
};
