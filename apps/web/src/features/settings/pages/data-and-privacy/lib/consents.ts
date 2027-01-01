import { APIError } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { accountModals } from '@/features/account';
import type { ValueSource } from '@/features/settings/lib/values';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const describeError = (error: unknown) => {
  const message = error instanceof APIError && error.status < 500 ? error.body.message : undefined;

  return message ?? intl.string(t.DATA_PRIVACY_UPDATE_CONSENTS_FAILED);
};

const updateConsents = async (grant: string[], revoke: string[]) => {
  try {
    await client.account.updateConsents(grant, revoke);
  } catch (error) {
    // The question may still be closing.
    void accountModals.consentsFailed.open({ message: describeError(error) }, { stackingBehavior: 'stack' });
  }
};

type Confirm = (options: { onConfirm: () => unknown }) => unknown;

/** Something the user lets Discord do with their data. It's asked before it's turned off. */
export const consentSetting = (name: string, confirm: Confirm): ValueSource<boolean> => ({
  useValue: () => useClientStore('account', ({ consents }) => consents[name]?.consented ?? false),

  setValue: (isAllowed) => {
    if (isAllowed) {
      void updateConsents([name], []);
    } else {
      confirm({ onConfirm: () => updateConsents([], [name]) });
    }
  },
});

/** Discord only sends some of them at the start. */
export const loadConsents = () => {
  client.account.loadConsents().catch(() => undefined);
};
