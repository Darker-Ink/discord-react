import { intl, t } from '@discord/i18n';
import { getErrorMessage } from '@discord/core';
import { showToast } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { backupCodesStore, showBackupCodes } from './backupCodesStore';
import { viewBackupCodes } from './passwordConfirms';

/** Asks for the password and the key that's mailed, and shows the codes. */
export const revealBackupCodes = () => void viewBackupCodes.open({ onCodes: showBackupCodes });

/** Replaces the codes. The old ones don't work after it. */
export const makeNewBackupCodes = async () => {
  const { proof } = backupCodesStore.getState();

  if (!proof) {
    revealBackupCodes();

    return;
  }

  try {
    showBackupCodes(await client.account.getBackupCodes(proof.key, proof.regenerateNonce, true), proof);
  } catch (error) {
    showToast({ text: getErrorMessage(error) ?? intl.string(t.SOMETHING_WENT_WRONG), variant: 'critical' });
  }
};
