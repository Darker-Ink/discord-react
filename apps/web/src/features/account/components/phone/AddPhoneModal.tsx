import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import type { ModalRenderProps } from 'discord-mana';
import { ConfirmPasswordModal } from '@/features/account/components/password/ConfirmPasswordModal';
import { client } from '@/shared/lib/client';
import { PhoneCodeStep } from './PhoneCodeStep';
import { PhoneNumberStep } from './PhoneNumberStep';

type Step = 'number' | 'code' | 'password';

export interface AddPhoneModalProps extends ModalRenderProps {
  onAdded?: () => void;
  initialStep?: Step;
}

/** Asks for a number, then the code that was texted to it, then the password. */
export const AddPhoneModal = ({ onAdded, initialStep = 'number', ...props }: AddPhoneModalProps) => {
  const [step, setStep] = useState(initialStep);
  const [phone, setPhone] = useState('');
  const [token, setToken] = useState('');

  switch (step) {
    case 'number':
      return (
        <PhoneNumberStep
          {...props}
          onSubmit={async (number) => {
            await client.account.sendPhoneCode(number);
            setPhone(number);
            setStep('code');
          }}
        />
      );

    case 'code':
      return (
        <PhoneCodeStep
          {...props}
          onResend={() => client.account.sendPhoneCode(phone)}
          onSubmit={async (code) => {
            setToken(await client.auth.verifyPhone(phone, code));
            setStep('password');
          }}
        />
      );

    case 'password':
      return (
        <ConfirmPasswordModal
          {...props}
          title={intl.string(t.USER_SETTINGS_EDIT_ACCOUNT_PASSWORD_LABEL)}
          onSubmit={async (password) => {
            await client.account.savePhone(token, password);
            onAdded?.();
          }}
        />
      );
  }
};
