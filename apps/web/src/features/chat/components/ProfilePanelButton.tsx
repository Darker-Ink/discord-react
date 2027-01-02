import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { HeaderBar, UserCircleStatusIcon } from 'discord-mana';
import { useHasProfileRoom } from '@/features/chat/hooks/useHasProfileRoom';
import { useOpenSearch } from '@/features/search';
import { setProfilePanelShown, useProfilePanelShown } from '@/features/user-profile';
import { useShortcutTarget } from '@/shared/hooks/useShortcutTarget';

interface ProfilePanelButtonProps {
  channel: Channel;

  /** There's no room for the profile next to a call. */
  isInCall: boolean;
}

export const ProfilePanelButton = ({ channel, isInCall }: ProfilePanelButtonProps) => {
  const isUnavailable = !useHasProfileRoom() || isInCall;
  const isOpen = useProfilePanelShown();
  const { isSearchOpen, closeSearch } = useOpenSearch(channel);
  const isShown = isOpen && !isUnavailable && !isSearchOpen;

  const getLabel = () => {
    if (isUnavailable) {
      return t.SHOW_USER_PROFILE_UNAVAILABLE;
    }

    return isShown ? t.HIDE_USER_PROFILE : t.SHOW_USER_PROFILE;
  };

  // The results of a search are in its place.
  const toggle = () => {
    closeSearch();
    setProfilePanelShown(!isShown);
  };

  useShortcutTarget('toggleMembers', toggle, !isUnavailable);

  return (
    <HeaderBar.Icon
      icon={UserCircleStatusIcon}
      selected={isShown}
      disabled={isUnavailable}
      tooltip={intl.string(getLabel())}
      onClick={toggle}
    />
  );
};
