import { intl, t } from '@discord/i18n';
import { Clickable, Menu, MenuItem, PencilIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { changeAvatar } from '@/features/profile-form/lib/changeImages';
import { openDecorations } from '@/features/profile-form/lib/pickers';
import type { ShownProfile } from '@/features/profile-form/lib/shownProfile';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { PreviewPicture } from '@/features/profile-form/components/PreviewPicture';
import styles from './PreviewAvatar.module.css';

interface PreviewAvatarProps {
  form: ProfileForm;
  shown: ShownProfile;
  isStatic: boolean;
}

/** Opens a menu to change the avatar or its decoration. In a server that needs Nitro. */
export const PreviewAvatar = ({ form, shown, isStatic }: PreviewAvatarProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const hasNitro = useNitroFeature('profileCustomization');

  if (isStatic || (form.guildId && !hasNitro)) {
    return (
      <div className={styles.avatar}>
        <PreviewPicture shown={shown} />
      </div>
    );
  }

  return (
    <Popout
      targetElementRef={ref}
      renderPopout={({ closePopout }) => (
        <Menu
          navId="user-settings-change-avatar"
          aria-label={intl.string(t.USER_SETTINGS_AVATAR_ACTIONS)}
          onClose={closePopout}
          onSelect={undefined}
        >
          <MenuItem
            id="change-avatar"
            label={intl.string(t.USER_SETTINGS_CHANGE_AVATAR)}
            action={() => changeAvatar(form)}
          />

          <MenuItem
            id="change-avatar-decoration"
            label={intl.string(t.USER_SETTINGS_CHANGE_AVATAR_DECORATION)}
            action={() => openDecorations(form.guildId)}
          />
        </Menu>
      )}
    >
      {(popoutProps) => (
        <Clickable {...popoutProps} innerRef={ref} className={styles.avatar}>
          <PreviewPicture shown={shown} className={styles.shaded} />
          <PencilIcon size="custom" width={20} height={20} color="white" className={styles.icon} />
        </Clickable>
      )}
    </Popout>
  );
};
