import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';
import type { SecurityKey } from '@discord/core';

export const continueWithoutBackup = defineConfirm(
  ({ warning, onConfirm }: { warning: string; onConfirm: () => void }) => ({
    title: intl.string(t.TWO_FA_CONFIRM_TITLE),
    confirmText: intl.string(t.TWO_FA_CONFIRM_CONFIRM),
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
  title: intl.string(t.TWO_FA_REMOVE),
  subtitle: intl.string(isLastMethod ? t.TWO_FA_REMOVE_CONFIRMATION_SCAM_WARNING : t.TWO_FA_REMOVE_CONFIRMATION),
  confirmText: intl.string(t.REMOVE),
  onConfirm: client.account.disableTotp,
}));

/** Other keys are removed without asking. */
export const removeLastSecurityKey = defineConfirm(({ securityKey }: { securityKey: SecurityKey }) => ({
  title: intl.string(t.PASSKEY_REMOVE_LAST_FACTOR_TITLE),
  subtitle: intl.string(t.PASSKEY_REMOVE_LAST_FACTOR_BODY),
  confirmText: intl.string(t.TWO_FA_WEBAUTHN_DELETE_CREDENTIAL),
  onConfirm: () => client.account.removeSecurityKey(securityKey.id),
}));
