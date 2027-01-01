import { intl, t } from '@discord/i18n';
import { TextButton } from 'discord-mana';
import { useState } from 'react';

const SHOWN_DIGITS = 4;

interface SmsPhoneNumberProps {
  phone: string;
}

export const SmsPhoneNumber = ({ phone }: SmsPhoneNumberProps) => {
  const [isShown, setShown] = useState(false);

  const toggle = () => (
    <TextButton text={intl.string(isShown ? t.HIDE : t.REVEAL)} onClick={() => setShown(!isShown)} key="toggle" />
  );

  return isShown
    ? intl.format(t.USER_SETTINGS_MFA_SMS_AUTH_PHONE_NUMBER_VISIBLE, { phone, toggleButton: toggle })
    : intl.format(t.USER_SETTINGS_MFA_SMS_AUTH_PHONE_NUMBER_HIDDEN, {
        phone: phone.slice(-SHOWN_DIGITS),
        toggleButton: toggle,
      });
};
