import { useState } from 'react';
import { intl, t } from '@discord-react/intl';
import { MultiStepModal, Stack, Text, TextInput, type ModalRenderProps } from 'discord-mana';
import { UserError, useSubmit, ModalForm } from '@/features/modals';
import { createSecurityKey } from '@/features/account/lib/webauthn';
import securityKeyPicture from '@/features/account/assets/security-key.png';
import { client } from '@/shared/lib/client';
import type { BackupCode, SecurityKeySetup } from '@discord-react/core';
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
    throw new UserError('An error occurred. Please try again.');
  }
};

export const AddSecurityKeyModal = ({
  setup,
  onAdded,
  initialStep = 'register',
  ...props
}: AddSecurityKeyModalProps) => {
  const [step, setStep] = useState<string>(initialStep);
  const [name, setName] = useState('My Key');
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
              title: isWaitingForKey ? 'Interact with your security key' : 'Register a Security Key',
              notice: error ? { message: error, type: 'critical', role: 'alert' } : undefined,
            },
            body: (
              <Text className={styles.step} variant="body-md/normal">
                {isWaitingForKey
                  ? 'You may need to tap your device or confirm a prompt.'
                  : 'When you are ready to authenticate, press the button below.'}
              </Text>
            ),
            nextButtonProps: {
              text: "Let's go",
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
                  <Text variant="body-md/normal">Choose a name for your new key</Text>

                  <TextInput
                    aria-label={intl.string(t.TWO_FA_WEBAUTHN_NAME_INSTRUCTIONS)}
                    autoFocus
                    value={name}
                    onChange={setName}
                  />
                </Stack>
              </Stack>
            ),
            nextButtonProps: {
              text: 'Finish',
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
