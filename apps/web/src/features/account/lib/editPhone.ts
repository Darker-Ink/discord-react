import { hasFlag, UserFlags, type User } from '@discord/core';
import { accountModals } from '@/features/account/modals';

/** Adds a phone number, or asks what to do with the one that's there. */
export const editPhone = (user: User) => {
  if (!user.phone) {
    return accountModals.addPhone.open();
  }

  return accountModals.editPhone.open({
    user,
    onEdit: () => void accountModals.addPhone.open(),
    onRemove: () => void accountModals.removePhone.open({ hasMfaSms: hasFlag(user.flags, UserFlags.MFASMS) }),
  });
};
