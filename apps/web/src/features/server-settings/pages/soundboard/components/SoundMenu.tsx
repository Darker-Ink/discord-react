import type { SoundboardSound } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { downloadSound } from '@/features/server-settings/pages/soundboard/lib/downloadSound';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';

interface SoundMenuProps {
  sound: SoundboardSound;

  /** Left out when the user can't change it. */
  onEdit?: () => void;

  onClose: () => void;
}

export const SoundMenu = ({ sound, onEdit, onClose }: SoundMenuProps) => {
  const copyIdItem = useCopyIdItem(intl.string(t.COPY_ID_SOUND), sound.sound_id, { isIconLast: true });

  return (
    <Menu navId="sound-button-context" aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)} onClose={onClose}>
      <MenuGroup>
        {onEdit && (
          <MenuItem
            id="edit-soundboard-sound"
            label={intl.string(t.SOUNDBOARD_CONTEXT_MENU_EDIT_SOUND)}
            action={onEdit}
          />
        )}

        <MenuItem
          id="download-soundboard-sound"
          label={intl.string(t.SOUNDBOARD_CONTEXT_MENU_DOWNLOAD_SOUND)}
          action={() => void downloadSound(sound.sound_id)}
        />

        {copyIdItem}
      </MenuGroup>
    </Menu>
  );
};
