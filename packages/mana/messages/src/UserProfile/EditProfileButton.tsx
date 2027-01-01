import { useRef } from 'react';
import { Button, Menu, MenuItem, Popout } from '@discord-mana/components';
import { PencilIcon } from '@discord-mana/icons';
import { useUserProfileActions } from './UserProfileActions';
import { useUserProfileI18n } from './userProfileI18n';

interface EditProfileButtonProps {
  /** In a server, the viewer picks between their profile there and the main one. */
  guildId: string | null;
  /** As wide as its text. */
  isCompact?: boolean;
  onClose?: () => void;
}

/** What the viewer gets on their own profile in place of a message box. */
export const EditProfileButton = ({ guildId, isCompact = false, onClose }: EditProfileButtonProps) => {
  const i18n = useUserProfileI18n();
  const { onEditProfile } = useUserProfileActions();
  const buttonRef = useRef<HTMLButtonElement>(null);
  if (onEditProfile == null) {
    return null;
  }
  const edit = (id: string | null) => {
    onClose?.();
    onEditProfile(id);
  };
  const buttonProps = {
    buttonRef,
    text: i18n.EDIT_PROFILE,
    icon: PencilIcon,
    variant: 'primary',
    size: 'sm',
    fullWidth: !isCompact,
    autoFocus: true,
  } as const;
  if (guildId == null) {
    return <Button {...buttonProps} onClick={() => edit(null)} />;
  }
  return (
    <Popout
      targetElementRef={buttonRef}
      align="center"
      renderPopout={({ closePopout }) => (
        <Menu navId="edit-profile-popout" aria-label={i18n.PROFILE_ACTIONS} onClose={closePopout} onSelect={undefined}>
          <MenuItem
            id="edit-server-profile"
            label={i18n.EDIT_SERVER_PROFILE}
            subtext={i18n.EDIT_SERVER_PROFILE_HELP}
            action={() => edit(guildId)}
          />
          <MenuItem
            id="edit-main-profile"
            label={i18n.EDIT_MAIN_PROFILE}
            subtext={i18n.EDIT_MAIN_PROFILE_HELP}
            action={() => edit(null)}
          />
        </Menu>
      )}
    >
      {(props) => <Button {...buttonProps} aria-expanded={props['aria-expanded']} onClick={() => props.onClick()} />}
    </Popout>
  );
};

EditProfileButton.displayName = 'UserProfileEditProfileButton';
