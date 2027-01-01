import { intl, t } from '@discord/i18n';

import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

const TEAMS_URL = 'https://discord.com/developers/teams';

export const logOutConfirm = defineConfirm(() => ({
  title: intl.string(t.LOGOUT),
  subtitle: intl.string(t.USER_SETTINGS_CONFIRM_LOGOUT),
  confirmText: intl.string(t.LOGOUT),
  onConfirm: () => client.auth.logout(),
}));

/** An account without a password. Others go through `client.account.delete`, which asks for it. */
export const deleteUnclaimedAccount = defineConfirm(() => ({
  title: intl.string(t.DELETE_ACCOUNT_TITLE),
  subtitle: intl.string(t.DELETE_ACCOUNT_BODY),
  confirmText: intl.string(t.DELETE_ACCOUNT),
  onConfirm: () => client.account.delete(''),
}));

/** An account that owns something can't be disabled or deleted. */
export const ownsServers = defineAlert(() => ({
  title: intl.string(t.DELETE_ACCOUNT_TRANSFER_OWNERSHIP_TITLE),
  subtitle: intl.string(t.DELETE_ACCOUNT_TRANSFER_OWNERSHIP_BODY),
}));

export const ownsTeams = defineAlert(() => ({
  title: intl.string(t.DELETE_ACCOUNT_TEAM_OWNERSHIP_TITLE),
  subtitle: intl.format(t.DELETE_ACCOUNT_TEAM_OWNERSHIP_BODY, { devPortalLink: TEAMS_URL }),
}));

interface DeauthorizeProps {
  /** Of the authorization, not the app. */
  tokenId: string;

  applicationName: string;
}

export const deauthorizeAppConfirm = defineConfirm(({ tokenId, applicationName }: DeauthorizeProps) => ({
  title: intl.string(t.DEAUTHORIZE_APP),
  subtitle: intl.formatToPlainString(t.DELETE_APP_CONFIRM_MSG_V2, { applicationName }),
  confirmText: intl.string(t.DEAUTHORIZE),
  onConfirm: () => client.applications.deauthorize(tokenId),
}));
