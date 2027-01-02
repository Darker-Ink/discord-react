import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GroupIcon, HeaderBar } from 'discord-mana';
import { setMemberListShown, useMemberListShown } from '@/features/member-list';
import { useOpenSearch } from '@/features/search';
import { useShortcutTarget } from '@/shared/hooks/useShortcutTarget';

export const MembersButton = ({ channel }: { channel: Channel }) => {
  const isChosen = useMemberListShown();
  const { isSearchOpen, closeSearch } = useOpenSearch(channel);
  const isShown = isChosen && !isSearchOpen;

  // The results of a search are in its place.
  const toggle = () => {
    closeSearch();
    setMemberListShown(!isShown);
  };

  useShortcutTarget('toggleMembers', toggle);

  return (
    <HeaderBar.Icon
      icon={GroupIcon}
      selected={isShown}
      tooltip={intl.string(isShown ? t.MEMBER_LIST_SHOWN : t.MEMBER_LIST_HIDDEN)}
      onClick={toggle}
    />
  );
};
