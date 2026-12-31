import { HeaderBar, UserCircleStatusIcon } from 'discord-mana';
import { toggleProfilePanel, useProfilePanelShown } from '@/features/user-profile';

export const ProfilePanelButton = () => {
  const isShown = useProfilePanelShown();

  return (
    <HeaderBar.Icon
      icon={UserCircleStatusIcon}
      selected={isShown}
      tooltip={isShown ? 'Hide User Profile' : 'Show User Profile'}
      onClick={toggleProfilePanel}
    />
  );
};
