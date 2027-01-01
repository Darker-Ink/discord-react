import { intl, t } from '@discord/i18n';
import { HeaderBar, UserCircleStatusIcon } from 'discord-mana';
import { toggleProfilePanel, useProfilePanelShown } from '@/features/user-profile';

interface ProfilePanelButtonProps {
  /** There's no room for the profile next to a call. */
  isUnavailable: boolean;
}

export const ProfilePanelButton = ({ isUnavailable }: ProfilePanelButtonProps) => {
  const isOpen = useProfilePanelShown();
  const isShown = isOpen && !isUnavailable;

  const getLabel = () => {
    if (isUnavailable) {
      return t.SHOW_USER_PROFILE_UNAVAILABLE;
    }

    return isShown ? t.HIDE_USER_PROFILE : t.SHOW_USER_PROFILE;
  };

  return (
    <HeaderBar.Icon
      icon={UserCircleStatusIcon}
      selected={isShown}
      disabled={isUnavailable}
      tooltip={intl.string(getLabel())}
      onClick={toggleProfilePanel}
    />
  );
};
