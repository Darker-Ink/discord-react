import { CollectibleType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AvatarSizes, useProfileAssets, type APIAvatarDecorationData } from 'discord-mana';
import { useState } from 'react';
import type { OwnedCollectible } from '@/features/profile-editor/hooks/useOwnedCollectibles';
import { usePicker } from '@/features/profile-editor/hooks/usePicker';
import { PreviewPicture } from '@/features/profile-form/components/PreviewPicture';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { PickedDetails } from './PickedDetails';
import { PickerGrid } from './PickerGrid';
import { PickerModal, type PickerProps } from './PickerModal';
import styles from './DecorationPicker.module.css';

const SIZE = 80;

const SMALL_ONES = [
  { size: AvatarSizes.SIZE_40, hasStatus: false },
  { size: AvatarSizes.SIZE_32, hasStatus: false },
  { size: AvatarSizes.SIZE_40, hasStatus: true },
  { size: AvatarSizes.SIZE_32, hasStatus: true },
];

/** Moves while the pointer is on it. */
const DecorationPicture = ({ item }: { item: OwnedCollectible }) => {
  const assets = useProfileAssets();
  const [isHovered, setIsHovered] = useState(false);
  const decoration = item as unknown as APIAvatarDecorationData;
  const src = assets.avatarDecorationURL({ decoration, canAnimate: isHovered, size: SIZE });

  return (
    <div className={styles.cover} onPointerEnter={() => setIsHovered(true)} onPointerLeave={() => setIsHovered(false)}>
      <img src={src ?? undefined} alt={item.name} className={styles.decoration} />
    </div>
  );
};

export const DecorationPicker = ({ guildId, ...modal }: PickerProps) => {
  const picker = usePicker({ guildId, field: 'avatarDecoration', type: CollectibleType.AvatarDecoration });
  const shown = getShownProfile(picker.form);

  return (
    <PickerModal {...modal} title={intl.string(t.USER_SETTINGS_COLLECTIBLES_CHANGE_AVATAR_DECORATION)} picker={picker}>
      <PickerGrid
        title={intl.string(t.USER_SETTINGS_COLLECTIBLES_AVATAR_DECORATIONS_SUBHEADER)}
        picker={picker}
        renderItem={(item) => <DecorationPicture item={item} />}
      />

      <div className={styles.preview}>
        <div className={styles.sizes}>
          <div className={styles.big}>
            <PreviewPicture shown={shown} size={AvatarSizes.SIZE_120} hasStatus={false} />
          </div>

          <div className={styles.column} aria-hidden>
            {SMALL_ONES.map(({ size, hasStatus }) => (
              <PreviewPicture key={`${size}-${hasStatus}`} shown={shown} size={size} hasStatus={hasStatus} />
            ))}
          </div>
        </div>

        <PickedDetails picker={picker} />
      </div>
    </PickerModal>
  );
};
