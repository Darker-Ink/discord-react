import { closeModal, isModalOpen } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { renderQuickSwitcherMenu } from '@/features/account/components/quick-switcher/QuickSwitcherMenu';
import { openConversation } from '@/features/dms';
import { openInviteLink } from '@/features/invites';
import { openSettings } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { getChannelPath, getOpenGuildId } from '@/shared/lib/routes';
import { getData } from './quickSwitcher/getData';
import { parseSearch, searchQuickSwitcher } from './quickSwitcher/searchQuickSwitcher';
import type { QuickSwitcherResult } from './quickSwitcher/types';
import { QUICK_SWITCHER_KEY, quickSwitcher } from './toolModals';

const MAX_MEMBERS = 100;

/** With "@", people of the open server are also found when they weren't loaded before. */
const findMembers = (typed: string) => {
  const { mode, query } = parseSearch(typed);
  const guildId = getOpenGuildId();

  if (mode === 'users' && query && guildId) {
    client.members.find([guildId], query, { limit: MAX_MEMBERS });
  }
};

const search = (typed: string) => {
  findMembers(typed);

  return searchQuickSwitcher(typed, getData());
};

const goTo = (result: QuickSwitcherResult) => {
  switch (result.type) {
    case 'user':
      return openConversation(result.id);

    case 'group':
      return navigate(getChannelPath(null, result.id));

    case 'guild':
      return navigate(getChannelPath(result.id));

    // The settings are the only one so far.
    case 'page':
      return openSettings();

    case 'link':
      return result.kind === 'invite' ? openInviteLink(result.url, { isFresh: true }) : navigate(result.url);

    default:
      return navigate(getChannelPath(result.channel.guild_id, result.id));
  }
};

/** Finds a person, channel or server to go to. */
export const openQuickSwitcher = () => {
  return quickSwitcher.open({
    search,
    watch: client.stores.members.subscribe,
    onSelect: (result) => void goTo(result),
    renderMenu: renderQuickSwitcherMenu,
  });
};

export const isQuickSwitcherOpen = () => isModalOpen(QUICK_SWITCHER_KEY);

export const toggleQuickSwitcher = () => {
  if (isQuickSwitcherOpen()) {
    closeModal(QUICK_SWITCHER_KEY);
  } else {
    void openQuickSwitcher();
  }
};
