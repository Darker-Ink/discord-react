import { intl, t } from '@discord/i18n';
import { PlusSmallIcon } from 'discord-mana';
import {
  accountModals,
  askToRemoveTotp,
  enableMfaSms,
  forgetBackupCodes,
  setUpSecurityKey,
  setUpTotp,
  useBackupCodes,
} from '@/features/account';
import { CategoryButton } from '@/features/settings/components/common/CategoryButton';
import { TrailingText } from '@/features/settings/components/common/TrailingText';
import { BackupCodes } from '@/features/settings/pages/account/components/BackupCodes';
import { SecurityKeys } from '@/features/settings/pages/account/components/SecurityKeys';
import { SmsPhoneNumber } from '@/features/settings/pages/account/components/SmsPhoneNumber';
import { useAccount } from '@/features/settings/pages/account/hooks/useAccount';
import {
  useCanSetUpMfa,
  useHasMfa,
  useHasSms,
  useHasTotp,
  useSmsLock,
  useTotpLock,
} from '@/features/settings/pages/account/hooks/useMfa';
import { button, category, custom, nestedPage, page } from '@/features/settings/lib/nodes/define';
import type { NoticeContent } from '@/features/settings/lib/nodes/types';
import { client } from '@/shared/lib/client';
import { withAccount } from './currentAccount';

const useUnverifiedNotice = (): NoticeContent | undefined => {
  return useCanSetUpMfa() ? undefined : { type: 'warning', role: 'none', message: intl.string(t.TWO_FA_NOT_VERIFIED) };
};

const securityKeys = category({
  key: 'security_keys_category',
  title: t.USER_SETTINGS_MFA_SECURITY_KEYS_TITLE,
  description: t.USER_SETTINGS_MFA_SECURITY_KEYS_SUBTITLE,
  useNotice: useUnverifiedNotice,

  useTrailing: () =>
    useCanSetUpMfa() && (
      <CategoryButton
        text={intl.string(t.USER_SETTINGS_MFA_SECURITY_KEYS_CTA)}
        icon={PlusSmallIcon}
        onClick={withAccount((user) => void setUpSecurityKey(user))}
      />
    ),

  items: [
    custom({
      key: 'security_keys_list',
      getSearchTerms: () => [intl.string(t.TWO_FA_WEBAUTHN_TITLE)],
      Component: SecurityKeys,
    }),
  ],
});

const startTotp = withAccount((user) => {
  const keys = client.stores.account.getState().securityKeys.value ?? [];

  void setUpTotp(user, keys.length > 0);
});

const authenticatorApp = category({
  key: 'authenticator_app_category',
  title: t.USER_SETTINGS_MFA_AUTH_APP_TITLE,
  description: t.USER_SETTINGS_MFA_AUTH_APP_SUBTITLE,
  useNotice: useUnverifiedNotice,
  staysWhenEmpty: true,

  useTrailing: () => {
    const canSetUp = useCanSetUpMfa();
    const hasTotp = useHasTotp();

    return (
      canSetUp &&
      !hasTotp && <CategoryButton text={intl.string(t.USER_SETTINGS_MFA_AUTH_APP_CTA)} onClick={startTotp} />
    );
  },

  items: [
    button({
      key: 'authenticator_app_disable_button',
      title: t.USER_SETTINGS_MFA_ENABLED,
      useDescription: useTotpLock,
      useIsDisabled: () => useTotpLock() !== undefined,
      useLabel: () => intl.string(t.REMOVE),
      useVariant: () => 'critical-secondary',

      useIsShown: () => {
        const canSetUp = useCanSetUpMfa();

        return useHasTotp() && canSetUp;
      },

      onClick: askToRemoveTotp,
    }),
  ],
});

const sms = category({
  key: 'sms_auth_category',
  title: t.USER_SETTINGS_MFA_SMS_AUTH_TITLE,
  useDescription: useSmsLock,
  staysWhenEmpty: true,

  useIsShown: () => {
    const canSetUp = useCanSetUpMfa();
    const hasMfa = useHasMfa();

    return useHasTotp() && canSetUp && hasMfa;
  },

  useTrailing: () => {
    const isLocked = useSmsLock() !== undefined;

    return (
      !useHasSms() && (
        <CategoryButton
          text={intl.string(t.USER_SETTINGS_MFA_SMS_AUTH_CTA)}
          disabled={isLocked}
          onClick={withAccount(enableMfaSms)}
        />
      )
    );
  },

  items: [
    button({
      key: 'sms_auth_disable_button',
      title: t.USER_SETTINGS_MFA_ENABLED,
      useIsShown: useHasSms,

      useDescription: () => {
        const phone = useAccount((user) => user?.phone);

        return phone ? <SmsPhoneNumber phone={phone} /> : undefined;
      },

      useLabel: () => intl.string(t.REMOVE),
      useVariant: () => 'critical-secondary',
      onClick: () => void accountModals.removeMfaSms.open(),
    }),
  ],
});

const backupCodes = category({
  key: 'backup_codes_category',
  title: t.USER_SETTINGS_MFA_BACKUP_CODES_TITLE,
  useIsShown: useHasMfa,

  useDescription: () =>
    useBackupCodes().length > 0
      ? intl.format(t.USER_SETTINGS_MFA_BACKUP_CODES_SUBTITLE_WITH_DISCLAIMER, {})
      : intl.string(t.USER_SETTINGS_MFA_BACKUP_CODES_SUBTITLE),

  items: [
    custom({
      key: 'backup_codes_setting',
      getSearchTerms: () => [intl.string(t.USER_SETTINGS_MFA_BACKUP_CODES_TITLE)],
      Component: BackupCodes,
    }),
  ],
});

export const mfaPage = nestedPage({
  key: 'account_mfa_nested_panel',

  useTrailing: () => (
    <TrailingText>{intl.string(useHasMfa() ? t.USER_SETTINGS_MFA_ENABLED : t.USER_SETTINGS_MFA_SET_UP)}</TrailingText>
  ),

  page: page({
    key: 'multi_factor_authentication',
    title: t.SETTINGS_TWO_FA,
    onShow: () => forgetBackupCodes,
    items: [securityKeys, authenticatorApp, sms, backupCodes],
  }),
});
