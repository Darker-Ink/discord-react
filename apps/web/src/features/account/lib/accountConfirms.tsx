import { ExternalLink } from '@/shared/components/ExternalLink';
import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { deauthorizeApp, deleteAccount } from './actions';

const TEAMS_URL = 'https://discord.com/developers/teams';

export const logOutConfirm = defineConfirm(() => ({
  title: 'Log Out',
  subtitle: 'Are you sure you want to logout?',
  confirmText: 'Log Out',
  onConfirm: () => client.auth.logout(),
}));

/** An account without a password. Others go through `deleteAccount`, which asks for it. */
export const deleteUnclaimedAccount = defineConfirm(() => ({
  title: 'Delete account',
  subtitle:
    'Are you sure that you want to delete your account? This will immediately log you out of your account and you will not be able to log in again.',
  confirmText: 'Delete Account',
  onConfirm: () => deleteAccount(''),
}));

/** An account that owns something can't be disabled or deleted. */
export const ownsServers = defineAlert(() => ({
  title: 'You own servers!',
  subtitle: 'In order to delete or disable your account you must first transfer ownership of all servers that you own.',
}));

export const ownsTeams = defineAlert(() => ({
  title: 'You own teams!',
  subtitle: (
    <>
      In order to delete or disable your account you must first transfer ownership of all developer teams that you own.
      Manage your teams in the <ExternalLink href={TEAMS_URL}>Developer Portal</ExternalLink>.
    </>
  ),
}));

interface DeauthorizeProps {
  /** Of the authorization, not the app. */
  tokenId: string;

  applicationName: string;
}

export const deauthorizeAppConfirm = defineConfirm(({ tokenId, applicationName }: DeauthorizeProps) => ({
  title: 'Deauthorize Application',
  subtitle: `This action will remove the link between your Discord account and ${applicationName}`,
  confirmText: 'Deauthorize',
  onConfirm: () => deauthorizeApp(tokenId),
}));
