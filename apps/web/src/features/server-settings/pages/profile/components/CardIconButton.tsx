import { intl, t } from '@discord/i18n';
import { FocusRing, PencilIcon } from 'discord-mana';
import { changeIcon } from '@/features/server-settings/pages/profile/lib/changeIcon';
import { ImageInput } from '@/shared/components/ImageUpload';
import styles from './CardIconButton.module.css';

/** Over the icon of the card. */
export const CardIconButton = () => (
  <FocusRing within>
    <div className={styles.button}>
      <PencilIcon size="custom" width={20} height={20} color="white" />

      <ImageInput
        aria-label={intl.string(t.GUILD_PROFILE_SETTINGS_CHANGE_ICON)}
        onChange={(_, file) => changeIcon(file)}
      />
    </div>
  </FocusRing>
);
