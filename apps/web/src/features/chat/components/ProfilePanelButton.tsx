import { intl, t } from '@discord-react/intl';
import { HeaderBar, UserCircleStatusIcon } from 'discord-mana';
import { toggleProfilePanel, useProfilePanelShown } from '@/features/user-profile';

export const ProfilePanelButton = () => {
  const isShown = useProfilePanelShown();

  return (
    <HeaderBar.Icon
      icon={UserCircleStatusIcon}
      selected={isShown}
      tooltip={intl.string(isShown ? t.HIDE_USER_PROFILE : t.SHOW_USER_PROFILE)}
      onClick={toggleProfilePanel}
    />
  );
};
