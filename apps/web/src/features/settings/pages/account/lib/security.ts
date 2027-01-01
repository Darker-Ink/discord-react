import { intl, t } from '@discord/i18n';
import { accountModals } from '@/features/account';
import { button, category } from '@/features/settings/lib/nodes/define';
import { mfaPage } from './mfa';
import { sessionsPage } from './sessions';

const password = button({
  key: 'account_change_password_setting',
  title: t.FORM_LABEL_PASSWORD,
  useLabel: () => intl.string(t.EDIT),
  useAriaLabel: () => intl.string(t.CHANGE_PASSWORD),
  useVariant: () => 'secondary',
  onClick: () => void accountModals.changePassword.open(),
});

export const securityCategory = category({
  key: 'account_password_security_category',
  title: t.USER_SETTINGS_ACCOUNT_PASSWORD_AND_SECURITY,
  items: [password, mfaPage, sessionsPage],
});
