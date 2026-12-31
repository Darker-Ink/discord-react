import { useState } from 'react';
import { KeyIcon, MultiStepModal, Stack, Text, TextInput, type ModalRenderProps } from 'discord-mana';
import { UserError, useSubmit } from '@/features/modals';
import type { BackupCode } from '@/features/account/lib/mfa';
import { addSecurityKey, type SecurityKeySetup } from '@/features/account/lib/securityKeys';
import { createSecurityKey } from '@/features/account/lib/webauthn';
import { ModalForm } from '@/features/account/components/form/ModalForm';
import { IconTile } from './IconTile';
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
    const backupCodes = await addSecurityKey(name, setup.ticket, credential);

    props.onClose();
    onAdded(backupCodes);
  });

  const isWaitingForKey = registering.isPending;
  const canSave = name.trim() !== '';

  const createNotice = (error?: string) => {
    return error ? ({ message: error, type: 'critical', role: 'alert' } as const) : undefined;
  };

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
              notice: createNotice(registering.error),
            },
            body: (
              <Text variant="body-md/normal">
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
            modalProps: { title: 'Name your security key', notice: createNotice(saving.error) },
            body: (
              <div className={styles.name}>
                <IconTile icon={KeyIcon} size="lg" />

                <Stack gap={8}>
                  <Text variant="body-md/normal">Choose a name for your new key</Text>

                  <TextInput
                    aria-label="Choose a name for your new key"
                    autoFocus
                    maxLength={32}
                    value={name}
                    onChange={setName}
                  />
                </Stack>
              </div>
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
