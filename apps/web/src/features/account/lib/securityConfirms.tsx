import { Text } from 'discord-mana';
import { defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';
import type { SecurityKey } from '@discord-react/core';

const SUPPORT_SCAM_WARNING =
  'someone reached out to you instead, back out and report them. Discord support will never contact you first in a direct message.';

export const continueWithoutBackup = defineConfirm(
  ({ warning, onConfirm }: { warning: string; onConfirm: () => void }) => ({
    title: 'Continue without Backup',
    confirmText: "I'm sure",
    children: (
      <Text variant="body-md/normal" color="text-subtle">
        {warning}
      </Text>
    ),
    onConfirm,
  }),
);

interface RemoveTotpProps {
  /** Without it the account is only protected by its password. */
  isLastMethod: boolean;
}

export const removeTotp = defineConfirm(({ isLastMethod }: RemoveTotpProps) => ({
  title: 'Remove Authenticator App',
  subtitle: isLastMethod
    ? `Heads up, removing your Authenticator App means your account will no longer require Multi-Factor Authentication to sign in. If you have not reached out to Discord support for help with removing your Authenticator App and ${SUPPORT_SCAM_WARNING}`
    : 'Are you sure you want to remove your Authenticator App?',
  confirmText: 'Remove',
  onConfirm: client.account.disableTotp,
}));

/** Other keys are removed without asking. */
export const removeLastSecurityKey = defineConfirm(({ securityKey }: { securityKey: SecurityKey }) => ({
  title: 'This is your last Passkey',
  subtitle: `Heads up, removing your Passkey means your account will no longer require Multi-Factor Authentication to sign in. If you have not reached out to Discord support for help with removing your Passkey and ${SUPPORT_SCAM_WARNING}`,
  confirmText: 'Delete',
  onConfirm: () => client.account.removeSecurityKey(securityKey.id),
}));
