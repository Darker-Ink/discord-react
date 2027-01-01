import { isDefaultMemberSearch } from '@discord/core';
import { memberModals } from '@/features/members/modals';
import { client } from '@/shared/lib/client';

/** Asks first when it takes back what the user is searching for. */
export const showNewMembers = (guildId: string, onShow: () => void) => {
  const search = client.stores.memberSearches.getState().searches[guildId];

  const show = () => {
    void client.memberSearch.showNewMembers(guildId);
    onShow();
  };

  if (search && isDefaultMemberSearch(search)) {
    show();
  } else {
    void memberModals.showNew.open({ onConfirm: show });
  }
};
