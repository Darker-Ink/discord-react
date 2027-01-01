import { app, dialog, type WebAuthnAccount } from 'electron';

const getName = ({ name, displayName }: WebAuthnAccount) => name ?? displayName ?? '';

/** A security key can have passkeys for more than one account. Windows asks by itself. */
export const chooseAccount = async (accounts: WebAuthnAccount[]) => {
  if (accounts.length === 1) {
    return accounts[0]?.credentialId;
  }

  const { response } = await dialog.showMessageBox({
    message: app.getName(),
    buttons: accounts.map(getName),

    // Closing it chooses none.
    cancelId: accounts.length,
  });

  return accounts[response]?.credentialId;
};
