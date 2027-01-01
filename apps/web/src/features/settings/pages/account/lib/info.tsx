import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { accountModals, editPhone, resendVerificationEmail } from '@/features/account';
import { useAccount, useIsClaimed, useIsUnclaimed } from '@/features/settings/pages/account/hooks/useAccount';
import { AccountEmail } from '@/features/settings/pages/account/components/AccountEmail';
import { AccountPhone } from '@/features/settings/pages/account/components/AccountPhone';
import { AccountUsername } from '@/features/settings/pages/account/components/AccountUsername';
import { button, category } from '@/features/settings/lib/nodes/define';
import type { NoticeContent } from '@/features/settings/lib/nodes/types';
import { isClaimed, withAccount } from './currentAccount';

const claimAccount = () => void accountModals.claimAccount.open();

const username = button({
  key: 'account_info_username_setting',
  title: t.USER_SETTINGS_LABEL_USERNAME,
  useDescription: () => (useIsUnclaimed() ? intl.string(t.POMELO_UPDATE_DISABLED_MESSAGE) : undefined),
  useTrailing: () => <AccountUsername />,
  useLabel: () => intl.string(t.EDIT),
  useAriaLabel: () => intl.string(t.USER_SETTINGS_ACCOUNT_EDIT_USERNAME_A11Y_LABEL),
  useVariant: () => 'secondary',
  useIsDisabled: useIsUnclaimed,
  onClick: withAccount((user) => void accountModals.changeUsername.open({ user })),
});

const claim = button({
  key: 'account_info_claim_account_setting',
  title: t.USER_SETTINGS_LABEL_EMAIL,
  useIsShown: useIsUnclaimed,
  useTrailing: () => <Text variant="body-md/medium">{intl.string(t.USER_SETTINGS_ADD_EMAIL_CLAIM)}</Text>,
  useLabel: () => intl.string(t.CLAIM_ACCOUNT_SHORT),
  useVariant: () => 'secondary',
  onClick: claimAccount,
});

const useHasEmail = () => useAccount((user) => Boolean(user?.email));
const useHasPhone = () => useAccount((user) => Boolean(user?.phone));

const email = button({
  key: 'account_info_email_setting',
  title: t.USER_SETTINGS_LABEL_EMAIL,
  useIsShown: useIsClaimed,
  useTrailing: () => <AccountEmail />,
  useLabel: () => intl.string(useHasEmail() ? t.EDIT : t.ADD),

  useAriaLabel: () =>
    intl.string(
      useHasEmail() ? t.USER_SETTINGS_ACCOUNT_EDIT_EMAIL_A11Y_LABEL : t.USER_SETTINGS_ACCOUNT_ADD_EMAIL_A11Y_LABEL,
    ),

  useVariant: () => 'secondary',
  onClick: withAccount((user) => void accountModals.changeEmail.open({ user })),
});

const phone = button({
  key: 'account_info_phone_setting',
  title: t.USER_SETTINGS_LABEL_PHONE_NUMBER,
  useIsShown: useIsClaimed,
  useTrailing: () => <AccountPhone />,
  useLabel: () => intl.string(useHasPhone() ? t.EDIT : t.ADD),

  useAriaLabel: () =>
    intl.string(
      useHasPhone() ? t.USER_SETTINGS_ACCOUNT_EDIT_PHONE_A11Y_LABEL : t.USER_SETTINGS_ACCOUNT_ADD_PHONE_A11Y_LABEL,
    ),

  useVariant: () => 'secondary',
  onClick: withAccount((user) => void editPhone(user)),
});

/** For an account that could be lost, or an email that wasn't verified yet. */
const useInfoNotice = (): NoticeContent | undefined => {
  const user = useAccount((account) => account);

  if (!user || (isClaimed(user) && (!user.email || user.verified))) {
    return undefined;
  }

  if (!isClaimed(user)) {
    return {
      type: 'critical',
      role: 'none',
      title: intl.string(t.UNCLAIMED_ACCOUNT_TITLE),
      message: intl.string(t.UNCLAIMED_ACCOUNT_BODY_2),
      action: { text: intl.string(t.CLAIM_ACCOUNT_LONG), onClick: claimAccount },
    };
  }

  return {
    type: 'warning',
    role: 'none',
    title: intl.string(t.UNVERIFIED_EMAIL_TITLE),
    message: intl.string(t.USER_SETTINGS_UNVERIFIED_EMAIL_BODY),
    action: {
      text: intl.string(t.RESEND_VERIFICATION_EMAIL),
      onClick: () => resendVerificationEmail(user.email ?? ''),
    },
  };
};

export const infoCategory = category({
  key: 'account_info_category',
  title: t.USER_SETTINGS_ACCOUNT_INFO,
  useIsShown: () => useAccount((user) => user !== null),
  useNotice: useInfoNotice,
  items: [username, claim, email, phone],
});
