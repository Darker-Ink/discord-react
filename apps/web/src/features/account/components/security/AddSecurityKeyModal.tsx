import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import { MultiStepModal, Stack, Text, TextInput, type ModalRenderProps } from 'discord-mana';
import { UserError, useSubmit, ModalForm } from '@/features/modals';
import { createSecurityKey } from '@/shared/lib/webauthn';
import securityKeyPicture from '@/features/account/assets/security-key.png';
import { client } from '@/shared/lib/client';
import type { BackupCode, SecurityKeySetup } from '@discord/core';
import styles from './AddSecurityKeyModal.module.css';

type Step = 'register' | 'name';

export interface AddSecurityKeyModalProps extends ModalRenderProps {
  setup: SecurityKeySetup;

  /** Called with the new backup codes, after the modal has closed. */
  onAdded: (backupCodes: BackupCode[]) => void;

  initialStep?: Step;
}

const register = async (challenge: string) => {
  try {
    return await createSecurityKey(challenge);
  } catch {
    throw new UserError(intl.string(t.MFA_V2_WEBAUTHN_GENERIC_ERROR));
  }
};

export const AddSecurityKeyModal = ({
  setup,
  onAdded,
  initialStep = 'register',
  ...props
}: AddSecurityKeyModalProps) => {
  const [step, setStep] = useState<string>(initialStep);
  const [name, setName] = useState(() => intl.string(t.TWO_FA_WEBAUTHN_REGISTER_KEY_PLACEHOLDER_NAME));
  const [credential, setCredential] = useState('');

  const registering = useSubmit(async () => {
    setCredential(await register(setup.challenge));
    setStep('name');
  });

  const saving = useSubmit(async () => {
    try {
      const backupCodes = await client.account.addSecurityKey(name, setup.ticket, credential);

      props.onClose();
      onAdded(backupCodes);
    } catch {
      setStep('register');

      throw new UserError(intl.string(t.ERROR_OCCURRED_TRY_AGAIN));
    }
  });

  const isWaitingForKey = registering.isPending;
  const canSave = name !== '';
  const error = registering.error ?? saving.error;

  return (
    <ModalForm canSubmit={step === 'name' && canSave} onSubmit={saving.submit}>
      <MultiStepModal
        {...props}
        currentStepKey={step}
        onStepChange={setStep}
        steps={[
          {
            stepKey: 'register',
            modalProps: {
              title: intl.string(isWaitingForKey ? t.TWO_FA_WEBAUTHN_INTERACT : t.TWO_FA_WEBAUTHN_REGISTER),
              notice: error ? { message: error, type: 'critical', role: 'alert' } : undefined,
            },
            body: (
              <Text className={styles.step} variant="body-md/normal">
                {intl.string(
                  isWaitingForKey ? t.TWO_FA_WEBAUTHN_INTERACT_INSTRUCTIONS : t.TWO_FA_WEBAUTHN_REGISTER_INSTRUCTIONS,
                )}
              </Text>
            ),
            nextButtonProps: {
              text: intl.string(t.TWO_FA_WEBAUTHN_REGISTER_CONFIRM),
              loading: isWaitingForKey,
              onClick: () => void registering.submit(),
            },
          },
          {
            stepKey: 'name',
            modalProps: { title: intl.string(t.TWO_FA_WEBAUTHN_NAME) },
            body: (
              <Stack className={styles.step} direction="horizontal" align="center" gap={16}>
                <img className={styles.picture} src={securityKeyPicture} alt="" />

                <Stack gap={8}>
                  <Text variant="body-md/normal">{intl.string(t.TWO_FA_WEBAUTHN_NAME_INSTRUCTIONS)}</Text>

                  <TextInput
                    aria-label={intl.string(t.TWO_FA_WEBAUTHN_NAME_INSTRUCTIONS)}
                    autoFocus
                    minLength={1}
                    value={name}
                    onChange={setName}
                  />
                </Stack>
              </Stack>
            ),
            nextButtonProps: {
              text: intl.string(t.TWO_FA_WEBAUTHN_REGISTER_FINISH),
              type: 'submit',
              disabled: !canSave,
              loading: saving.isPending,
              autoFocus: false,
              onClick: undefined,
            },
          },
        ]}
      />
    </ModalForm>
  );
};
