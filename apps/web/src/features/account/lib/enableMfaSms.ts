import type { User } from '@discord/core';
import { accountModals } from '@/features/account/modals';
import { client } from '@/shared/lib/client';

/** Needs a phone number first. */
export const enableMfaSms = (user: User) => {
  if (user.phone) {
    void client.account.enableMfaSms();
  } else {
    void accountModals.addPhone.open({ onAdded: () => void client.account.enableMfaSms() });
  }
};
