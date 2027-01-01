import { AuthenticatorType, type SecurityKey } from '@discord/core';
import { client } from '@/shared/lib/client';
import { removeLastSecurityKey, removeTotp } from './securityConfirms';

/** What's known stays when it fails. */
const getSecurityKeys = async () => {
  await client.account.loadSecurityKeys({ force: true });

  return client.stores.account.getState().securityKeys.value ?? [];
};

/** Asks before the authenticator app goes, with a longer warning when there's nothing else. */
export const askToRemoveTotp = async () => {
  const keys = await getSecurityKeys();

  void removeTotp.open({ isLastMethod: keys.length === 0 });
};

/** Only asks when there's nothing else. */
export const deleteSecurityKey = async (securityKey: SecurityKey) => {
  const keys = await getSecurityKeys();
  const hasApp = client.stores.account.getState().authenticatorTypes.includes(AuthenticatorType.App);

  if (keys.length === 1 && !hasApp) {
    void removeLastSecurityKey.open({ securityKey });
  } else {
    await client.account.removeSecurityKey(securityKey);
  }
};
