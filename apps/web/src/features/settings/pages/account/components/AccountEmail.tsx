import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { useAccount } from '@/features/settings/pages/account/hooks/useAccount';
import { SecretText } from './SecretText';

const hide = (email: string) => {
  const [name, domain] = email.split('@');

  return `${'*'.repeat(name.length)}@${domain}`;
};

export const AccountEmail = () => {
  const email = useAccount((user) => user?.email);

  return email ? (
    <SecretText
      text={email}
      hiddenText={hide(email)}
      revealLabel={intl.string(t.USER_SETTINGS_ACCOUNT_REVEAL_EMAIL_A11Y_LABEL)}
      hideLabel={intl.string(t.USER_SETTINGS_ACCOUNT_HIDE_EMAIL_A11Y_LABEL)}
    />
  ) : (
    <Text variant="body-md/medium">{intl.string(t.USER_SETTINGS_NO_EMAIL_PLACEHOLDER)}</Text>
  );
};
