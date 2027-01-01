import { CollectibleType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { ProfileEffectConfig } from 'discord-mana';
import { usePicker } from '@/features/profile-editor/hooks/usePicker';
import { ProfilePreview } from '@/features/profile-form/components/preview/ProfilePreview';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import profileSample from '@/features/wishlist/assets/profile-sample-small.png';
import { PickedDetails } from './PickedDetails';
import { PickerGrid } from './PickerGrid';
import { PickerModal, type PickerProps } from './PickerModal';
import styles from './EffectPicker.module.css';

const EffectPicture = ({ effect }: { effect: ProfileEffectConfig }) => (
  <>
    <img src={profileSample} alt={effect.accessibilityLabel} className={styles.picture} />
    <img src={`${effect.thumbnailPreviewSrc}?width=100&height=195`} alt={effect.title} className={styles.picture} />
  </>
);

export const EffectPicker = ({ guildId, ...modal }: PickerProps) => {
  const picker = usePicker({ guildId, field: 'effect', type: CollectibleType.ProfileEffect });

  return (
    <PickerModal
      {...modal}
      isFitted
      title={intl.string(t.USER_SETTINGS_COLLECTIBLES_CHANGE_PROFILE_EFFECT)}
      picker={picker}
    >
      <PickerGrid
        isTall
        title={intl.string(t.USER_SETTINGS_COLLECTIBLES_PROFILE_EFFECTS_SUBHEADER)}
        picker={picker}
        renderItem={(item) => <EffectPicture effect={item as unknown as ProfileEffectConfig} />}
      />

      <div className={styles.preview}>
        <ProfilePreview isStatic form={picker.form} shown={getShownProfile(picker.form)} />
        <PickedDetails picker={picker} />
      </div>
    </PickerModal>
  );
};
