import { intl, t } from '@discord/i18n';
import { deleteAccount, disableAccount } from '@/features/account';
import { button, category } from '@/features/settings/lib/nodes/define';
import { useIsClaimed } from '@/features/settings/pages/account/hooks/useAccount';

const disable = button({
  key: 'account_disable_setting',
  title: t.DISABLE_YOUR_ACCOUNT,
  description: t.DISABLE_YOUR_ACCOUNT_BODY,
  useIsShown: useIsClaimed,
  useLabel: () => intl.string(t.DISABLE_ACCOUNT),
  useVariant: () => 'critical-secondary',
  onClick: disableAccount,
});

const close = button({
  key: 'account_delete_setting',
  title: t.CLOSE_YOUR_ACCOUNT,
  description: t.CLOSE_YOUR_ACCOUNT_BODY,
  useLabel: () => intl.string(t.DELETE_ACCOUNT),
  useVariant: () => 'critical-primary',
  onClick: deleteAccount,
});

export const removalCategory = category({ key: 'account_removal_category', items: [disable, close] });
