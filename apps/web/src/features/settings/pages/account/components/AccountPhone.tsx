import { intl, t } from '@discord/i18n';
import { Stack, Text } from 'discord-mana';
import { useAccount } from '@/features/settings/pages/account/hooks/useAccount';
import { SecretText } from './SecretText';

const SHOWN_DIGITS = 4;

const hide = (phone: string) => `${'*'.repeat(phone.length - SHOWN_DIGITS)}${phone.slice(-SHOWN_DIGITS)}`;

export const AccountPhone = () => {
  const phone = useAccount((user) => user?.phone);

  return phone ? (
    <Stack direction="horizontal" align="center" justify="end" gap="md">
      <SecretText
        text={phone}
        hiddenText={hide(phone)}
        revealLabel={intl.string(t.USER_SETTINGS_ACCOUNT_REVEAL_PHONE_A11Y_LABEL)}
        hideLabel={intl.string(t.USER_SETTINGS_ACCOUNT_HIDE_PHONE_A11Y_LABEL)}
      />
    </Stack>
  ) : (
    <Text variant="body-md/medium">{intl.string(t.USER_SETTINGS_NO_PHONE_PLACEHOLDER)}</Text>
  );
};
