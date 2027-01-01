import { CollectibleType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { APIProfileFrame } from 'discord-mana';
import { usePicker } from '@/features/profile-editor/hooks/usePicker';
import { ProfilePreview } from '@/features/profile-form/components/preview/ProfilePreview';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { FramePreview } from '@/features/wishlist/components/previews/FramePreview';
import { PickedDetails } from './PickedDetails';
import { PickerGrid } from './PickerGrid';
import { PickerModal, type PickerProps } from './PickerModal';
import previewStyles from './EffectPicker.module.css';
import styles from './FramePicker.module.css';

export const FramePicker = ({ guildId, ...modal }: PickerProps) => {
  const picker = usePicker({ guildId, field: 'frame', type: CollectibleType.ProfileFrame });

  return (
    <PickerModal
      {...modal}
      isFitted
      title={intl.string(t.USER_SETTINGS_COLLECTIBLES_CHANGE_PROFILE_FRAME)}
      picker={picker}
    >
      <PickerGrid
        isTall
        title={intl.string(t.USER_SETTINGS_COLLECTIBLES_PROFILE_FRAMES_SUBHEADER)}
        picker={picker}
        tileClassName={styles.tile}
        renderItem={(item) => <FramePreview isSmall frame={item as unknown as APIProfileFrame} />}
      />

      <div className={previewStyles.preview}>
        <ProfilePreview isStatic form={picker.form} shown={getShownProfile(picker.form)} />
        <PickedDetails picker={picker} />
      </div>
    </PickerModal>
  );
};
