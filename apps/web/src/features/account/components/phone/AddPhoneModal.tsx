import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import type { PhoneChangeReason } from '@discord/core';
import type { ModalRenderProps } from 'discord-mana';
import { ConfirmPasswordModal } from '@/features/account/components/password/ConfirmPasswordModal';
import { isPhoneReverification } from '@/features/account/lib/requiredActions';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { PhoneCodeStep } from './PhoneCodeStep';
import { PhoneNumberStep } from './PhoneNumberStep';

type Step = 'number' | 'code' | 'password';

export interface AddPhoneModalProps extends ModalRenderProps {
  onAdded?: () => void;
  initialStep?: Step;

  /** Why the number is asked for. */
  reason?: PhoneChangeReason;
}

/** Asks for a number, then the code that was texted to it, then the password. */
export const AddPhoneModal = ({
  onAdded,
  initialStep = 'number',
  reason = 'user_settings_update',
  ...props
}: AddPhoneModalProps) => {
  const [step, setStep] = useState(initialStep);
  const [phone, setPhone] = useState('');
  const [token, setToken] = useState('');
  const user = useCurrentUser();
  const isReverification = useClientStore('account', (account) => isPhoneReverification(account.requiredAction, user));

  const { sendPhoneCode, sendReverificationCode, savePhone, reverifyPhone } = client.account;
  const sendCode = isReverification ? sendReverificationCode : sendPhoneCode;
  const save = isReverification ? reverifyPhone : savePhone;

  switch (step) {
    case 'number':
      return (
        <PhoneNumberStep
          {...props}
          onSubmit={async (number) => {
            await sendCode(number, reason);
            setPhone(number);
            setStep('code');
          }}
        />
      );

    case 'code':
      return (
        <PhoneCodeStep
          {...props}
          onResend={() => sendCode(phone, reason)}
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
            await save(token, password, reason);
            onAdded?.();
          }}
        />
      );
  }
};
