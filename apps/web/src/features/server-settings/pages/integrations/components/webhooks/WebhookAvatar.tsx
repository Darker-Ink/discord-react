import { intl, t } from '@discord/i18n';
import { Anchor, FocusRing, isThemeDark, useThemeContext } from 'discord-mana';
import darkIcon from '@/features/server-settings/pages/integrations/assets/add-picture-dark.svg';
import lightIcon from '@/features/server-settings/pages/integrations/assets/add-picture-light.svg';
import { ImageInput } from '@/shared/components/ImageUpload';
import styles from './WebhookAvatar.module.css';

const MIN_SIZE = 128;

interface WebhookAvatarProps {
  image: string;
  canRemove: boolean;
  onChange: (dataUri: string | null) => void;
}

/** The picture of a webhook, which asks for a new one when it's clicked. */
export const WebhookAvatar = ({ image, canRemove, onChange }: WebhookAvatarProps) => {
  const { theme } = useThemeContext();

  return (
    <div className={styles.avatar}>
      <FocusRing within>
        <div className={styles.frame}>
          <div className={styles.picture} style={{ backgroundImage: `url("${image}")` }}>
            <ImageInput aria-label={intl.string(t.CHANGE_AVATAR)} onChange={onChange} />
          </div>

          <img src={isThemeDark(theme) ? darkIcon : lightIcon} alt="" className={styles.icon} />
        </div>
      </FocusRing>

      {canRemove ? (
        <Anchor className={styles.remove} onClick={() => onChange(null)}>
          {intl.string(t.REMOVE)}
        </Anchor>
      ) : (
        <small className={styles.size}>{intl.format(t.MINIMUM_IMAGE_SIZE, { size: MIN_SIZE })}</small>
      )}
    </div>
  );
};
